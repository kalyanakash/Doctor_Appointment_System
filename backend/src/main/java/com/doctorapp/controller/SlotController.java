package com.doctorapp.controller;

import com.doctorapp.dto.SlotDTO;
import com.doctorapp.service.SlotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/slots")
@RequiredArgsConstructor
@Tag(name = "Slots", description = "Slot management APIs")
public class SlotController {

    private final SlotService slotService;

    @GetMapping("/available")
    @Operation(summary = "Get available slots for a doctor on a date")
    public ResponseEntity<List<SlotDTO>> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(slotService.getAvailableSlots(doctorId, date));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all slots for a doctor on a date")
    public ResponseEntity<List<SlotDTO>> getAllSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(slotService.getAllSlotsByDoctorAndDate(doctorId, date));
    }
}
