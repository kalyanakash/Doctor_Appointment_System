package com.doctorapp.controller;

import com.doctorapp.dto.DoctorDTO;
import com.doctorapp.dto.SlotDTO;
import com.doctorapp.service.DoctorService;
import com.doctorapp.service.SlotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
@Tag(name = "Doctors", description = "Doctor management APIs")
public class DoctorController {

    private final DoctorService doctorService;
    private final SlotService slotService;

    @GetMapping
    @Operation(summary = "Get all doctors — returns paginated response compatible with frontend")
    public ResponseEntity<Map<String, Object>> getDoctors(
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<DoctorDTO> doctors = doctorService.getDoctorsByFilter(mode, specialization);

        // Filter by name if provided
        if (name != null && !name.isBlank()) {
            String q = name.toLowerCase();
            doctors = doctors.stream()
                    .filter(d -> d.getName().toLowerCase().contains(q))
                    .toList();
        }

        // Return Spring Page-compatible response
        Map<String, Object> response = new HashMap<>();
        response.put("content", doctors);
        response.put("totalElements", doctors.size());
        response.put("totalPages", 1);
        response.put("number", 0);
        response.put("size", size);
        response.put("first", true);
        response.put("last", true);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get doctor by ID")
    public ResponseEntity<DoctorDTO> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    // Frontend calls GET /doctors/{id}/slots?date=YYYY-MM-DD
    @GetMapping("/{id}/slots")
    @Operation(summary = "Get available slots for a doctor on a date")
    public ResponseEntity<List<SlotDTO>> getDoctorSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(slotService.getAvailableSlots(id, date));
    }
}
