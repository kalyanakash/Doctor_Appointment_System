package com.doctorapp.dto;

import lombok.Data;
import java.util.Map;

@Data
public class AnalyticsDTO {
    // Frontend admin dashboard expects these exact field names
    private long totalAppointments;
    private long confirmedCount;
    private long completedCount;
    private long cancelledCount;
    private long noShowCount;
    private long totalDoctors;
    private long activeDoctors;
    private long totalPatients;
    private double totalRevenue;
    private Map<String, Long> appointmentsBySpecialty;

    // Legacy fields kept for backward compat
    private long totalUsers;
    private long confirmedAppointments;
    private long completedAppointments;
    private long cancelledAppointments;
    private Map<String, Double> revenueByMode;
    private Map<String, Double> revenueBySpecialization;
    private Map<String, Long> appointmentsByMode;
    private Map<String, Long> appointmentsBySpecialization;
}
