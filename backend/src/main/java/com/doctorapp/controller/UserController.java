package com.doctorapp.controller;

import com.doctorapp.dto.UpdateUserRequest;
import com.doctorapp.dto.UserDTO;
import com.doctorapp.model.User;
import com.doctorapp.repository.UserRepository;
import com.doctorapp.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User profile APIs")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    @GetMapping("/profile")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<UserDTO> getProfile(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserByEmail(authentication.getName()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update current user profile")
    public ResponseEntity<UserDTO> updateProfile(
            @RequestBody UpdateUserRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(userService.updateUser(user.getId(), request));
    }

    // Frontend calls PUT /users/me
    @PutMapping("/me")
    @Operation(summary = "Update current user profile (frontend endpoint)")
    public ResponseEntity<UserDTO> updateMe(
            @RequestBody UpdateUserRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(userService.updateUser(user.getId(), request));
    }

    // Frontend calls GET /users/me
    @GetMapping("/me")
    @Operation(summary = "Get current user profile (frontend endpoint)")
    public ResponseEntity<UserDTO> getMe(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserByEmail(authentication.getName()));
    }
}
