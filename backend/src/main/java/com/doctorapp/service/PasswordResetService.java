package com.doctorapp.service;

import com.doctorapp.exception.BadRequestException;
import com.doctorapp.model.User;
import com.doctorapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    // In-memory OTP store: email -> {otp, expiry}
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    private record OtpEntry(String otp, LocalDateTime expiry) {}

    /**
     * Generate a 6-digit OTP, store it, and email it to the user.
     */
    public void sendOtp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("No account found with this email address."));

        String otp = String.format("%06d", new Random().nextInt(999999));
        otpStore.put(email.toLowerCase(), new OtpEntry(otp, LocalDateTime.now().plusMinutes(10)));

        sendOtpEmail(user.getName(), email, otp);
        log.info("Password reset OTP sent to {}", email);
    }

    /**
     * Verify OTP and set the new password.
     */
    public void resetPassword(String email, String otp, String newPassword) {
        String key = email.toLowerCase();
        OtpEntry entry = otpStore.get(key);

        if (entry == null) {
            throw new BadRequestException("No OTP was requested for this email. Please request a new one.");
        }
        if (LocalDateTime.now().isAfter(entry.expiry())) {
            otpStore.remove(key);
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }
        if (!entry.otp().equals(otp.trim())) {
            throw new BadRequestException("Invalid OTP. Please check and try again.");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found."));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        otpStore.remove(key); // OTP used — remove it
        log.info("Password reset successful for {}", email);
    }

    private void sendOtpEmail(String name, String email, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(email);
            helper.setSubject("Your Password Reset OTP - MediCare");
            helper.setText(buildOtpEmailBody(name, otp), true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", email, e.getMessage());
            throw new RuntimeException("Failed to send OTP email. Please try again.");
        }
    }

    private String buildOtpEmailBody(String name, String otp) {
        return "<html><body style='margin:0;padding:0;background:#FDF6EE;font-family:Arial,sans-serif;'>" +
               "<div style='max-width:560px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(180,120,80,0.10);'>" +

               // Header
               "<div style='background:#E8A87C;padding:32px 40px;text-align:center;'>" +
               "<h1 style='margin:0;color:#fff;font-size:24px;'>Password Reset</h1>" +
               "<p style='margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;'>Use the OTP below to reset your password</p>" +
               "</div>" +

               // Body
               "<div style='padding:36px 40px;text-align:center;'>" +
               "<p style='color:#3D2C1E;font-size:15px;margin-bottom:8px;'>Hi <strong>" + name + "</strong>,</p>" +
               "<p style='color:#9B8B7A;font-size:14px;line-height:1.7;margin-bottom:32px;'>We received a request to reset your MediCare password. Use the OTP below — it expires in <strong>10 minutes</strong>.</p>" +

               // OTP box
               "<div style='background:#FDF6EE;border:2px dashed #E8A87C;border-radius:16px;padding:24px 32px;display:inline-block;margin-bottom:32px;'>" +
               "<p style='margin:0 0 6px;font-size:12px;color:#9B8B7A;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;'>Your OTP</p>" +
               "<p style='margin:0;font-size:42px;font-weight:700;color:#E8A87C;letter-spacing:12px;font-family:monospace;'>" + otp + "</p>" +
               "</div>" +

               "<p style='color:#9B8B7A;font-size:13px;line-height:1.6;'>If you didn't request this, you can safely ignore this email.<br>Your password will not be changed.</p>" +
               "</div>" +

               // Footer
               "<div style='background:#FDF6EE;padding:20px 40px;text-align:center;border-top:1px solid #EDE0D4;'>" +
               "<p style='margin:0;color:#9B8B7A;font-size:12px;'>This is an automated email. Please do not reply.</p>" +
               "</div>" +
               "</div></body></html>";
    }
}
