package com.doctorapp.controller;

import com.doctorapp.dto.AuthResponse;
import com.doctorapp.dto.LoginRequest;
import com.doctorapp.dto.RegisterRequest;
import com.doctorapp.service.AuthService;
import com.doctorapp.service.PasswordResetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Register and Login APIs")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @PostMapping("/register")
    @Operation(summary = "Register a new user — returns JWT token immediately")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Login user")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh token (stub)")
    public ResponseEntity<AuthResponse> refresh(@RequestBody Map<String, String> body) {
        String refreshToken = body.get("refreshToken");
        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.status(401).build();
        }
        AuthResponse response = new AuthResponse();
        response.setAccessToken(refreshToken);
        response.setRefreshToken(refreshToken);
        return ResponseEntity.ok(response);
    }

    // ── Forgot Password ──────────────────────────────────────────────────────

    @PostMapping("/forgot-password")
    @Operation(summary = "Send OTP to email for password reset")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        passwordResetService.sendOtp(email.trim().toLowerCase());
        return ResponseEntity.ok(Map.of("message", "OTP sent to your email address"));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Verify OTP and set new password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String otp      = body.get("otp");
        String password = body.get("password");
        passwordResetService.resetPassword(email, otp, password);
        return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
    }
}
