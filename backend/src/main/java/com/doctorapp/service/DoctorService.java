package com.doctorapp.service;

import com.doctorapp.dto.DoctorDTO;
import com.doctorapp.exception.ResourceNotFoundException;
import com.doctorapp.model.Doctor;
import com.doctorapp.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public List<DoctorDTO> getAllDoctors() {
        return doctorRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<DoctorDTO> getDoctorsByFilter(String mode, String specialization) {
        List<Doctor> doctors;
        if (mode != null && specialization != null) {
            doctors = doctorRepository.findByModeAndSpecialization(Doctor.Mode.valueOf(mode.toUpperCase()), specialization);
        } else if (mode != null) {
            doctors = doctorRepository.findByMode(Doctor.Mode.valueOf(mode.toUpperCase()));
        } else if (specialization != null) {
            doctors = doctorRepository.findBySpecialization(specialization);
        } else {
            doctors = doctorRepository.findAll();
        }
        return doctors.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public DoctorDTO getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        return toDTO(doctor);
    }

    public DoctorDTO addDoctor(DoctorDTO dto) {
        Doctor doctor = Doctor.builder()
                .name(dto.getName())
                .specialization(dto.getSpecialization() != null ? dto.getSpecialization() : dto.getSpecialtyName())
                .mode(Doctor.Mode.valueOf(dto.getMode().toUpperCase()))
                .consultationFee(dto.getConsultationFee())
                .build();
        return toDTO(doctorRepository.save(doctor));
    }

    public DoctorDTO updateDoctor(Long id, DoctorDTO dto) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        if (dto.getName() != null) doctor.setName(dto.getName());
        String spec = dto.getSpecialization() != null ? dto.getSpecialization() : dto.getSpecialtyName();
        if (spec != null) doctor.setSpecialization(spec);
        if (dto.getMode() != null) doctor.setMode(Doctor.Mode.valueOf(dto.getMode().toUpperCase()));
        if (dto.getConsultationFee() != null) doctor.setConsultationFee(dto.getConsultationFee());
        return toDTO(doctorRepository.save(doctor));
    }

    public void deleteDoctor(Long id) {
        if (!doctorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Doctor not found with id: " + id);
        }
        doctorRepository.deleteById(id);
    }

    public DoctorDTO toDTO(Doctor doctor) {
        DoctorDTO dto = new DoctorDTO();
        dto.setId(doctor.getId());
        dto.setName(doctor.getName());
        dto.setSpecialization(doctor.getSpecialization());
        dto.setSpecialtyName(doctor.getSpecialization()); // frontend expects specialtyName
        dto.setMode(doctor.getMode().name());
        dto.setConsultationFee(doctor.getConsultationFee());
        dto.setActive(true);       // default active
        dto.setRating(5.0);        // default rating
        dto.setExperienceYears(5); // default experience
        dto.setBio("Experienced specialist in " + doctor.getSpecialization() + ".");
        dto.setClinicAddress("123 Medical Street, Health City");
        return dto;
    }
}
