package com.doctorapp.controller;

import com.doctorapp.dto.AppointmentDTO;
import com.doctorapp.dto.AppointmentRequest;
import com.doctorapp.model.User;
import com.doctorapp.repository.UserRepository;
import com.doctorapp.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@Tag(name = "Appointments", description = "Appointment booking APIs")
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;

    // Frontend calls POST /appointments (not /appointments/book)
    @PostMapping
    @Operation(summary = "Book an appointment")
    public ResponseEntity<AppointmentDTO> bookAppointment(
            @RequestBody AppointmentRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(appointmentService.bookAppointment(user.getId(), request));
    }

    // Keep old endpoint for backward compat
    @PostMapping("/book")
    @Operation(summary = "Book an appointment (legacy)")
    public ResponseEntity<AppointmentDTO> bookAppointmentLegacy(
            @RequestBody AppointmentRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(appointmentService.bookAppointment(user.getId(), request));
    }

    // Frontend calls GET /appointments/my
    @GetMapping("/my")
    @Operation(summary = "Get current user's appointments")
    public ResponseEntity<List<AppointmentDTO>> getMyAppointments(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(appointmentService.getUserAppointments(user.getId()));
    }

    // Frontend calls PATCH /appointments/{id}/status with {status: "CANCELLED"}
    @PatchMapping("/{id}/status")
    @Operation(summary = "Update appointment status")
    public ResponseEntity<AppointmentDTO> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String status = body.get("status");
        if ("CANCELLED".equalsIgnoreCase(status)) {
            User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
            boolean isAdmin = authentication.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            return ResponseEntity.ok(appointmentService.cancelAppointment(id, user.getId(), isAdmin));
        }
        return ResponseEntity.ok(appointmentService.updateStatus(id, status));
    }

    // Keep old cancel endpoint
    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel an appointment")
    public ResponseEntity<AppointmentDTO> cancelAppointment(
            @PathVariable Long id,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(appointmentService.cancelAppointment(id, user.getId(), isAdmin));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get appointment by ID")
    public ResponseEntity<AppointmentDTO> getAppointment(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(id));
    }
}
