package com.doctorapp.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class SlotDTO {
    private Long id;
    private Long doctorId;
    private String doctorName;
    private LocalDate slotDate;   // frontend expects slotDate
    private LocalTime startTime;  // frontend expects startTime
    private LocalTime endTime;    // frontend expects endTime
    private boolean isLocked;     // frontend expects isLocked
    private boolean isBooked;
}
