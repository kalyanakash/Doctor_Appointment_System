package com.doctorapp.service;

import com.doctorapp.dto.SlotDTO;
import com.doctorapp.exception.ResourceNotFoundException;
import com.doctorapp.model.Doctor;
import com.doctorapp.model.Slot;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.SlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SlotService {

    private final SlotRepository slotRepository;
    private final DoctorRepository doctorRepository;

    public List<SlotDTO> getAvailableSlots(Long doctorId, LocalDate date) {
        List<Slot> slots = slotRepository.findAvailableSlots(doctorId, date);

        // For today: only show slots that are at least 30 minutes from now
        LocalDate today = LocalDate.now();
        if (date.equals(today)) {
            LocalTime cutoff = LocalTime.now().plusMinutes(30);
            slots = slots.stream()
                    .filter(s -> s.getTime().isAfter(cutoff))
                    .collect(Collectors.toList());
        }

        return slots.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<SlotDTO> getAllSlotsByDoctorAndDate(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        return slotRepository.findByDoctorAndDate(doctor, date)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public SlotDTO addSlot(Long doctorId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        Slot slot = Slot.builder()
                .doctor(doctor)
                .date(date)
                .time(startTime)
                .isBooked(false)
                .build();
        return toDTO(slotRepository.save(slot));
    }

    public void deleteSlot(Long slotId) {
        Slot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));
        if (slot.isBooked()) {
            throw new RuntimeException("Cannot delete a booked slot");
        }
        slotRepository.deleteById(slotId);
    }

    public SlotDTO toDTO(Slot slot) {
        SlotDTO dto = new SlotDTO();
        dto.setId(slot.getId());
        dto.setDoctorId(slot.getDoctor().getId());
        dto.setDoctorName(slot.getDoctor().getName());
        dto.setSlotDate(slot.getDate());       // frontend expects slotDate
        dto.setStartTime(slot.getTime());      // frontend expects startTime
        dto.setEndTime(slot.getTime().plusMinutes(30)); // 30-min slots
        dto.setBooked(slot.isBooked());
        dto.setLocked(false);                  // no lock concept in current model
        return dto;
    }
}
