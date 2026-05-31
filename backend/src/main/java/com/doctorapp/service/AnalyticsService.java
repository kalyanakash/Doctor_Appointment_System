package com.doctorapp.service;

import com.doctorapp.dto.AnalyticsDTO;
import com.doctorapp.model.Appointment;
import com.doctorapp.repository.AppointmentRepository;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;

    public AnalyticsDTO getDashboardAnalytics() {
        AnalyticsDTO dto = new AnalyticsDTO();

        List<Appointment> all = appointmentRepository.findAll();

        long confirmed = all.stream().filter(a -> a.getStatus() == Appointment.Status.CONFIRMED).count();
        long completed = all.stream().filter(a -> a.getStatus() == Appointment.Status.COMPLETED).count();
        long cancelled = all.stream().filter(a -> a.getStatus() == Appointment.Status.CANCELLED).count();
        long noShow = all.stream().filter(a -> a.getStatus() == Appointment.Status.NO_SHOW).count();

        // Frontend admin dashboard expects these exact field names
        dto.setTotalAppointments(all.size());
        dto.setConfirmedCount(confirmed);
        dto.setCompletedCount(completed);
        dto.setCancelledCount(cancelled);
        dto.setNoShowCount(noShow);
        dto.setTotalDoctors(doctorRepository.count());
        dto.setActiveDoctors(doctorRepository.count());
        dto.setTotalPatients(userRepository.count());

        Double totalRevenue = appointmentRepository.getTotalRevenue();
        dto.setTotalRevenue(totalRevenue != null ? totalRevenue : 0.0);

        // Appointments by specialty — frontend expects appointmentsBySpecialty
        Map<String, Long> bySpecialty = new HashMap<>();
        appointmentRepository.getAppointmentCountBySpecialization().forEach(row ->
                bySpecialty.put(row[0].toString(), ((Number) row[1]).longValue()));
        dto.setAppointmentsBySpecialty(bySpecialty);

        // Legacy fields
        dto.setTotalUsers(userRepository.count());
        dto.setConfirmedAppointments(confirmed);
        dto.setCompletedAppointments(completed);
        dto.setCancelledAppointments(cancelled);

        Map<String, Double> revenueByMode = new HashMap<>();
        appointmentRepository.getRevenueByMode().forEach(row ->
                revenueByMode.put(row[0].toString(), ((Number) row[1]).doubleValue()));
        dto.setRevenueByMode(revenueByMode);

        Map<String, Double> revenueBySpec = new HashMap<>();
        appointmentRepository.getRevenueBySpecialization().forEach(row ->
                revenueBySpec.put(row[0].toString(), ((Number) row[1]).doubleValue()));
        dto.setRevenueBySpecialization(revenueBySpec);

        dto.setAppointmentsBySpecialization(bySpecialty);

        return dto;
    }

    @Scheduled(cron = "0 0 0 * * *")
    public void generateDailySummary() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        LocalDateTime start = yesterday.atStartOfDay();
        LocalDateTime end = yesterday.atTime(23, 59, 59);
        List<Appointment> daily = appointmentRepository.findByCreatedAtBetween(start, end);
        double revenue = daily.stream()
                .filter(a -> a.getStatus() != Appointment.Status.CANCELLED)
                .mapToDouble(a -> a.getDoctor().getConsultationFee()).sum();
        log.info("Daily Summary {}: {} appointments, ₹{} revenue", yesterday, daily.size(), revenue);
    }
}
