package com.doctorapp.service;

import com.doctorapp.model.Appointment;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendAppointmentConfirmation(Appointment appointment) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(appointment.getUser().getEmail());
            helper.setSubject("Appointment Confirmed ✅ - MediCare");
            helper.setText(buildConfirmationBody(appointment), true);
            mailSender.send(message);
            log.info("Confirmation email sent to {}", appointment.getUser().getEmail());
        } catch (Exception e) {
            log.error("Failed to send confirmation email: {}", e.getMessage());
        }
    }

    public void sendAppointmentCancellation(Appointment appointment) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(appointment.getUser().getEmail());
            helper.setSubject("Appointment Cancelled ❌ - MediCare");
            helper.setText(buildCancellationBody(appointment), true);
            mailSender.send(message);
            log.info("Cancellation email sent to {}", appointment.getUser().getEmail());
        } catch (Exception e) {
            log.error("Failed to send cancellation email: {}", e.getMessage());
        }
    }

    /**
     * Safe version — takes plain strings to avoid Hibernate lazy-load issues
     * when called after a @Transactional method.
     */
    public void sendCancellationEmail(String toEmail, String userName, String doctorName,
                                       String specialization, String slotDate, String slotTime, String mode) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(toEmail);
            helper.setSubject("Appointment Cancelled ❌ - MediCare");
            helper.setText(buildCancellationBodyFromStrings(userName, doctorName, specialization, slotDate, slotTime, mode), true);
            mailSender.send(message);
            log.info("Cancellation email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send cancellation email to {}: {}", toEmail, e.getMessage());
        }
    }

    private String buildConfirmationBody(Appointment appointment) {
        String accentColor = "#E8A87C";
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='margin:0;padding:0;background:#FDF6EE;font-family:DM Sans,Arial,sans-serif;'>");
        sb.append("<div style='max-width:600px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(180,120,80,0.10);'>");

        // Header
        sb.append("<div style='background:").append(accentColor).append(";padding:32px 40px;text-align:center;'>");
        sb.append("<h1 style='margin:0;color:#fff;font-size:26px;letter-spacing:-0.5px;'>Appointment Confirmed!</h1>");
        sb.append("<p style='margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;'>Your booking is all set 🎉</p>");
        sb.append("</div>");

        // Body
        sb.append("<div style='padding:32px 40px;'>");
        sb.append("<p style='color:#3D2C1E;font-size:15px;'>Dear <strong>").append(appointment.getUser().getName()).append("</strong>,</p>");
        sb.append("<p style='color:#9B8B7A;font-size:14px;line-height:1.7;'>Your appointment has been successfully booked. Here are your details:</p>");

        // Details card
        sb.append("<div style='background:#FDF6EE;border-radius:14px;padding:24px;margin:24px 0;'>");
        sb.append(detailRow("Doctor", "Dr. " + appointment.getDoctor().getName()));
        sb.append(detailRow("Specialization", appointment.getDoctor().getSpecialization()));
        sb.append(detailRow("Date", appointment.getSlot().getDate().toString()));
        sb.append(detailRow("Time", appointment.getSlot().getTime().toString()));
        sb.append(detailRow("Mode", appointment.getMode() == com.doctorapp.model.Doctor.Mode.ONLINE ? "Online Consultation" : "In-Person Visit"));
        sb.append(detailRow("Consultation Fee", "₹" + appointment.getDoctor().getConsultationFee()));

        if (appointment.getMode() == com.doctorapp.model.Doctor.Mode.ONLINE && appointment.getMeetingLink() != null) {
            sb.append("<div style='margin-top:16px;padding-top:16px;border-top:1px solid #EDE0D4;'>");
            sb.append("<p style='margin:0 0 6px;font-size:12px;color:#9B8B7A;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;'>Meeting Link</p>");
            sb.append("<a href='").append(appointment.getMeetingLink()).append("' style='color:#E8A87C;font-size:14px;font-weight:600;'>")
              .append(appointment.getMeetingLink()).append("</a>");
            sb.append("<p style='margin:8px 0 0;font-size:12px;color:#9B8B7A;'>Please join 5 minutes before your appointment time.</p>");
            sb.append("</div>");
        } else if (appointment.getClinicAddress() != null) {
            sb.append("<div style='margin-top:16px;padding-top:16px;border-top:1px solid #EDE0D4;'>");
            sb.append("<p style='margin:0 0 6px;font-size:12px;color:#9B8B7A;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;'>Clinic Address</p>");
            sb.append("<p style='margin:0;font-size:14px;color:#3D2C1E;'>").append(appointment.getClinicAddress()).append("</p>");
            sb.append("<p style='margin:8px 0 0;font-size:12px;color:#9B8B7A;'>Please carry a valid ID and arrive 10 minutes early.</p>");
            sb.append("</div>");
        }
        sb.append("</div>");

        sb.append("<p style='color:#9B8B7A;font-size:13px;'>Thank you for choosing <strong style='color:#E8A87C;'>MediCare</strong>. We wish you good health!</p>");
        sb.append("</div>");

        // Footer
        sb.append("<div style='background:#FDF6EE;padding:20px 40px;text-align:center;border-top:1px solid #EDE0D4;'>");
        sb.append("<p style='margin:0;color:#9B8B7A;font-size:12px;'>This is an automated email. Please do not reply.</p>");
        sb.append("</div>");
        sb.append("</div></body></html>");
        return sb.toString();
    }

    private String buildCancellationBody(Appointment appointment) {
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='margin:0;padding:0;background:#FDF6EE;font-family:DM Sans,Arial,sans-serif;'>");
        sb.append("<div style='max-width:600px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(180,120,80,0.10);'>");

        // Header — red tone for cancellation
        sb.append("<div style='background:#E09090;padding:32px 40px;text-align:center;'>");
        sb.append("<h1 style='margin:0;color:#fff;font-size:26px;letter-spacing:-0.5px;'>Appointment Cancelled</h1>");
        sb.append("<p style='margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;'>Your appointment has been cancelled</p>");
        sb.append("</div>");

        // Body
        sb.append("<div style='padding:32px 40px;'>");
        sb.append("<p style='color:#3D2C1E;font-size:15px;'>Dear <strong>").append(appointment.getUser().getName()).append("</strong>,</p>");
        sb.append("<p style='color:#9B8B7A;font-size:14px;line-height:1.7;'>Your appointment has been successfully cancelled. The slot has been freed up.</p>");

        // Cancelled appointment details
        sb.append("<div style='background:#FDF6EE;border-radius:14px;padding:24px;margin:24px 0;border-left:4px solid #E09090;'>");
        sb.append("<p style='margin:0 0 14px;font-size:13px;font-weight:700;color:#B05050;text-transform:uppercase;letter-spacing:0.04em;'>Cancelled Appointment Details</p>");
        sb.append(detailRow("Doctor", "Dr. " + appointment.getDoctor().getName()));
        sb.append(detailRow("Specialization", appointment.getDoctor().getSpecialization()));
        sb.append(detailRow("Date", appointment.getSlot().getDate().toString()));
        sb.append(detailRow("Time", appointment.getSlot().getTime().toString()));
        sb.append(detailRow("Mode", appointment.getMode() == com.doctorapp.model.Doctor.Mode.ONLINE ? "Online Consultation" : "In-Person Visit"));
        sb.append("</div>");

        // Rebook CTA
        sb.append("<div style='background:rgba(232,168,124,0.08);border:1px solid #EDE0D4;border-radius:14px;padding:20px;margin-top:8px;text-align:center;'>");
        sb.append("<p style='margin:0 0 12px;color:#3D2C1E;font-size:14px;'>Need to book another appointment?</p>");
        sb.append("<a href='http://localhost:3000/doctors' style='display:inline-block;background:#E8A87C;color:#fff;text-decoration:none;padding:10px 28px;border-radius:12px;font-weight:600;font-size:14px;'>Find a Doctor</a>");
        sb.append("</div>");

        sb.append("<p style='color:#9B8B7A;font-size:13px;margin-top:24px;'>If you did not cancel this appointment, please contact us immediately.</p>");
        sb.append("</div>");

        // Footer
        sb.append("<div style='background:#FDF6EE;padding:20px 40px;text-align:center;border-top:1px solid #EDE0D4;'>");
        sb.append("<p style='margin:0;color:#9B8B7A;font-size:12px;'>This is an automated email. Please do not reply.</p>");
        sb.append("</div>");
        sb.append("</div></body></html>");
        return sb.toString();
    }

    private String detailRow(String label, String value) {
        return "<div style='display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #EDE0D4;'>" +
               "<span style='font-size:13px;color:#9B8B7A;font-weight:500;'>" + label + "</span>" +
               "<span style='font-size:13px;color:#3D2C1E;font-weight:600;'>" + value + "</span>" +
               "</div>";
    }

    private String buildCancellationBodyFromStrings(String userName, String doctorName,
            String specialization, String slotDate, String slotTime, String mode) {
        String modeLabel = "ONLINE".equalsIgnoreCase(mode) ? "Online Consultation" : "In-Person Visit";
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='margin:0;padding:0;background:#FDF6EE;font-family:Arial,sans-serif;'>");
        sb.append("<div style='max-width:600px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(180,120,80,0.10);'>");

        // Header
        sb.append("<div style='background:#E09090;padding:32px 40px;text-align:center;'>");
        sb.append("<h1 style='margin:0;color:#fff;font-size:26px;'>Appointment Cancelled</h1>");
        sb.append("<p style='margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;'>Your appointment has been cancelled</p>");
        sb.append("</div>");

        // Body
        sb.append("<div style='padding:32px 40px;'>");
        sb.append("<p style='color:#3D2C1E;font-size:15px;'>Dear <strong>").append(userName).append("</strong>,</p>");
        sb.append("<p style='color:#9B8B7A;font-size:14px;line-height:1.7;'>Your appointment has been successfully cancelled. The slot has been freed up.</p>");

        // Details card
        sb.append("<div style='background:#FDF6EE;border-radius:14px;padding:24px;margin:24px 0;border-left:4px solid #E09090;'>");
        sb.append("<p style='margin:0 0 14px;font-size:13px;font-weight:700;color:#B05050;text-transform:uppercase;'>Cancelled Appointment Details</p>");
        sb.append(detailRow("Doctor", "Dr. " + doctorName));
        sb.append(detailRow("Specialization", specialization));
        sb.append(detailRow("Date", slotDate));
        sb.append(detailRow("Time", slotTime));
        sb.append(detailRow("Mode", modeLabel));
        sb.append("</div>");

        // Rebook CTA
        sb.append("<div style='background:rgba(232,168,124,0.08);border:1px solid #EDE0D4;border-radius:14px;padding:20px;text-align:center;'>");
        sb.append("<p style='margin:0 0 12px;color:#3D2C1E;font-size:14px;'>Need to book another appointment?</p>");
        sb.append("<a href='http://localhost:3000/doctors' style='display:inline-block;background:#E8A87C;color:#fff;text-decoration:none;padding:10px 28px;border-radius:12px;font-weight:600;font-size:14px;'>Find a Doctor</a>");
        sb.append("</div>");

        sb.append("<p style='color:#9B8B7A;font-size:13px;margin-top:24px;'>If you did not cancel this appointment, please contact us immediately.</p>");
        sb.append("</div>");

        // Footer
        sb.append("<div style='background:#FDF6EE;padding:20px 40px;text-align:center;border-top:1px solid #EDE0D4;'>");
        sb.append("<p style='margin:0;color:#9B8B7A;font-size:12px;'>This is an automated email. Please do not reply.</p>");
        sb.append("</div>");
        sb.append("</div></body></html>");
        return sb.toString();
    }
}
