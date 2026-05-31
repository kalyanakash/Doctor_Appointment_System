package com.doctorapp.dto;

import lombok.Data;

@Data
public class DoctorDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String specialization;   // backend field name (kept for compatibility)
    private String specialtyName;    // frontend expects this
    private String mode;
    private String clinicAddress;
    private Double consultationFee;
    private boolean isActive;
    private String bio;
    private Double rating;
    private Integer experienceYears;
}
