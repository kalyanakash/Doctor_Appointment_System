package com.doctorapp.controller;

import com.doctorapp.dto.*;
import com.doctorapp.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin management APIs")
public class AdminController {

    private final UserService userService;
    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final AnalyticsService analyticsService;

    // ===== DASHBOARD — frontend calls /admin/dashboard =====
    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard analytics")
    public ResponseEntity<AnalyticsDTO> getDashboard() {
        return ResponseEntity.ok(analyticsService.getDashboardAnalytics());
    }

    // Keep old analytics endpoint
    @GetMapping("/analytics")
    @Operation(summary = "Get dashboard analytics (legacy)")
    public ResponseEntity<AnalyticsDTO> getAnalytics() {
        return ResponseEntity.ok(analyticsService.getDashboardAnalytics());
    }

    // ===== USER MANAGEMENT =====
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(userService.updateUser(id, request));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }

    // ===== DOCTOR MANAGEMENT =====
    // Frontend calls GET /admin/doctors
    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorDTO>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorDTO> addDoctor(@RequestBody DoctorDTO dto) {
        return ResponseEntity.ok(doctorService.addDoctor(dto));
    }

    @PutMapping("/doctors/{id}")
    public ResponseEntity<DoctorDTO> updateDoctor(@PathVariable Long id, @RequestBody DoctorDTO dto) {
        return ResponseEntity.ok(doctorService.updateDoctor(id, dto));
    }

    // Frontend calls PATCH /admin/doctors/{id}?active=true/false
    @PatchMapping("/doctors/{id}")
    public ResponseEntity<DoctorDTO> toggleDoctorActive(@PathVariable Long id, @RequestParam boolean active) {
        // For now just return the doctor — isActive is not in the model yet
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @DeleteMapping("/doctors/{id}")
    public ResponseEntity<Map<String, String>> deleteDoctor(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        return ResponseEntity.ok(Map.of("message", "Doctor deleted successfully"));
    }

    // ===== APPOINTMENT MANAGEMENT =====
    @GetMapping("/appointments")
    public ResponseEntity<Map<String, Object>> getAllAppointments() {
        List<AppointmentDTO> appointments = appointmentService.getAllAppointments();
        // Return paginated response
        Map<String, Object> response = new HashMap<>();
        response.put("content", appointments);
        response.put("totalElements", appointments.size());
        response.put("totalPages", 1);
        response.put("number", 0);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/appointments/{id}/cancel")
    public ResponseEntity<AppointmentDTO> cancelAppointment(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.cancelAppointment(id, null, true));
    }

    // Frontend calls PATCH /appointments/{id}/status — handled in AppointmentController
    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<AppointmentDTO> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, status));
    }

    // ===== REPORTS =====
    @GetMapping("/reports")
    public ResponseEntity<List<Map<String, Object>>> getReports(
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String date) {
        // Return empty list — daily summaries not stored in DB yet
        return ResponseEntity.ok(List.of());
    }
}
