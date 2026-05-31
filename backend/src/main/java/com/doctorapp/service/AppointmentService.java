package com.doctorapp.service;

import com.doctorapp.dto.AppointmentDTO;
import com.doctorapp.dto.AppointmentRequest;
import com.doctorapp.exception.BadRequestException;
import com.doctorapp.exception.ResourceNotFoundException;
import com.doctorapp.model.*;
import com.doctorapp.repository.AppointmentRepository;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.SlotRepository;
import com.doctorapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final SlotRepository slotRepository;
    private final EmailService emailService;

    @Transactional
    public AppointmentDTO bookAppointment(Long userId, AppointmentRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        // Default mode to doctor's mode if not provided
        Doctor.Mode mode;
        try {
            mode = request.getMode() != null
                    ? Doctor.Mode.valueOf(request.getMode().toUpperCase())
                    : doctor.getMode();
        } catch (IllegalArgumentException e) {
            mode = doctor.getMode();
        }

        Slot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (slot.isBooked()) {
            throw new BadRequestException("This slot is already booked. Please select another slot.");
        }

        slot.setBooked(true);
        slotRepository.save(slot);

        Appointment.AppointmentBuilder builder = Appointment.builder()
                .user(user)
                .doctor(doctor)
                .slot(slot)
                .mode(mode)
                .status(Appointment.Status.CONFIRMED);

        if (mode == Doctor.Mode.ONLINE) {
            builder.meetingLink("https://meet.doctorapp.com/" + UUID.randomUUID().toString().substring(0, 8));
        } else {
            builder.clinicAddress("Dr. " + doctor.getName() + "'s Clinic, 123 Medical Street, Health City. Please arrive 10 minutes early.");
        }

        Appointment appointment = appointmentRepository.save(builder.build());

        try { emailService.sendAppointmentConfirmation(appointment); } catch (Exception ignored) {}

        return toDTO(appointment);
    }

    @Transactional
    public AppointmentDTO cancelAppointment(Long appointmentId, Long userId, boolean isAdmin) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!isAdmin && !appointment.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own appointments");
        }
        if (appointment.getStatus() == Appointment.Status.CANCELLED) {
            throw new BadRequestException("Appointment is already cancelled");
        }
        if (appointment.getStatus() == Appointment.Status.COMPLETED) {
            throw new BadRequestException("Cannot cancel a completed appointment");
        }

        // Eagerly read all data needed for email BEFORE status change
        String userEmail   = appointment.getUser().getEmail();
        String userName    = appointment.getUser().getName();
        String doctorName  = appointment.getDoctor().getName();
        String specialization = appointment.getDoctor().getSpecialization();
        String slotDate    = appointment.getSlot().getDate().toString();
        String slotTime    = appointment.getSlot().getTime().toString();
        String mode        = appointment.getMode().name();

        appointment.setStatus(Appointment.Status.CANCELLED);
        appointmentRepository.save(appointment);

        Slot slot = appointment.getSlot();
        slot.setBooked(false);
        slotRepository.save(slot);

        AppointmentDTO dto = toDTO(appointment);

        // Send email AFTER transaction data is ready — using pre-loaded strings to avoid lazy-load issues
        try {
            emailService.sendCancellationEmail(userEmail, userName, doctorName, specialization, slotDate, slotTime, mode);
        } catch (Exception e) {
            log.error("Failed to send cancellation email to {}: {}", userEmail, e.getMessage());
        }

        return dto;
    }

    @Transactional
    public AppointmentDTO updateStatus(Long appointmentId, String status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        Appointment.Status newStatus = Appointment.Status.valueOf(status.toUpperCase());
        appointment.setStatus(newStatus);

        if (newStatus == Appointment.Status.CANCELLED) {
            Slot slot = appointment.getSlot();
            slot.setBooked(false);
            slotRepository.save(slot);
        }

        return toDTO(appointmentRepository.save(appointment));
    }

    public List<AppointmentDTO> getUserAppointments(Long userId) {
        return appointmentRepository.findByUserId(userId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<AppointmentDTO> getAllAppointments() {
        return appointmentRepository.findAll()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public AppointmentDTO getAppointmentById(Long id) {
        return toDTO(appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found")));
    }

    public AppointmentDTO toDTO(Appointment a) {
        AppointmentDTO dto = new AppointmentDTO();
        dto.setId(a.getId());

        // Patient fields — frontend expects patientId, patientName, patientEmail
        dto.setPatientId(a.getUser().getId());
        dto.setPatientName(a.getUser().getName());
        dto.setPatientEmail(a.getUser().getEmail());

        dto.setDoctorId(a.getDoctor().getId());
        dto.setDoctorName(a.getDoctor().getName());
        dto.setSpecialtyName(a.getDoctor().getSpecialization()); // frontend expects specialtyName

        dto.setSlotId(a.getSlot().getId());
        dto.setSlotDate(a.getSlot().getDate());
        dto.setStartTime(a.getSlot().getTime());
        dto.setEndTime(a.getSlot().getTime().plusMinutes(30)); // 30-min slots

        dto.setMode(a.getMode().name());
        dto.setStatus(a.getStatus().name());

        // Frontend expects videoLink and clinicInstructions
        dto.setVideoLink(a.getMeetingLink());
        dto.setClinicInstructions(a.getClinicAddress());

        dto.setBookedAt(a.getCreatedAt());
        dto.setUpdatedAt(a.getCreatedAt());

        return dto;
    }
}
