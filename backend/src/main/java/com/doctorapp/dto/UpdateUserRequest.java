package com.doctorapp.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateUserRequest {
    private String name;
    private LocalDate dob;
    private String phone;   // removed strict validation to allow frontend flexibility
    private String aadhaar;
}
