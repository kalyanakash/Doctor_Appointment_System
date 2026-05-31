package com.doctorapp.dto;

import lombok.Data;

@Data
public class AppointmentRequest {
    private Long doctorId;
    private Long slotId;
    private String mode;
    private String notes;  // optional notes from frontend
}
