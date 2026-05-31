package com.doctorapp.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private String role; // PATIENT, DOCTOR, ADMIN — frontend sends this
    // Legacy fields kept optional
    private String confirmPassword;
    private String aadhaar;
    private String dob;
}
