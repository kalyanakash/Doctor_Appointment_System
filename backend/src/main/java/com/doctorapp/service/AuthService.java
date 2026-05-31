package com.doctorapp.service;

import com.doctorapp.dto.AuthResponse;
import com.doctorapp.dto.LoginRequest;
import com.doctorapp.dto.RegisterRequest;
import com.doctorapp.exception.BadRequestException;
import com.doctorapp.model.User;
import com.doctorapp.repository.UserRepository;
import com.doctorapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        // Map frontend role (PATIENT/DOCTOR) to backend role (USER/ADMIN)
        User.Role role = User.Role.USER;
        if ("ADMIN".equalsIgnoreCase(request.getRole())) {
            role = User.Role.ADMIN;
        }

        // Parse dob if provided, otherwise use a default
        LocalDate dob = LocalDate.of(1990, 1, 1);
        if (request.getDob() != null && !request.getDob().isEmpty()) {
            try { dob = LocalDate.parse(request.getDob()); } catch (Exception ignored) {}
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .dob(dob)
                .phone(request.getPhone() != null ? request.getPhone() : "0000000000")
                .aadhaar(request.getAadhaar() != null ? request.getAadhaar() : "000000000000")
                .role(role)
                .build();

        userRepository.save(user);

        // Auto-login after register — return token
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = jwtUtil.generateToken(userDetails);

        // Map backend role to frontend role name
        String frontendRole = mapRole(user.getRole());

        return AuthResponse.builder()
                .accessToken(token)
                .refreshToken(token) // same token, no refresh flow
                .userId(String.valueOf(user.getId()))
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(frontendRole)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = jwtUtil.generateToken(userDetails);

        String frontendRole = mapRole(user.getRole());

        return AuthResponse.builder()
                .accessToken(token)
                .refreshToken(token)
                .userId(String.valueOf(user.getId()))
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(frontendRole)
                .build();
    }

    private String mapRole(User.Role role) {
        // Map backend USER -> frontend PATIENT
        return switch (role) {
            case ADMIN -> "ADMIN";
            default -> "PATIENT";
        };
    }
}
