package com.doctorapp.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
public class AppointmentDTO {
    private Long id;

    // Patient info — frontend expects patientId, patientName, patientEmail
    private Long patientId;
    private String patientName;
    private String patientEmail;

    // Doctor info
    private Long doctorId;
    private String doctorName;
    private String specialtyName;   // frontend expects specialtyName

    // Slot info — frontend expects slotDate, startTime, endTime
    private Long slotId;
    private LocalDate slotDate;
    private LocalTime startTime;
    private LocalTime endTime;

    private String mode;
    private String status;
    private String notes;
    private String videoLink;           // frontend expects videoLink
    private String clinicInstructions;  // frontend expects clinicInstructions
    private LocalDateTime bookedAt;     // frontend expects bookedAt
    private LocalDateTime updatedAt;
}
