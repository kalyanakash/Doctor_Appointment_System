package com.doctorapp.config;

import com.doctorapp.model.Doctor;
import com.doctorapp.model.Slot;
import com.doctorapp.model.User;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.SlotRepository;
import com.doctorapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final SlotRepository slotRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        initAdmin();
        initDoctors();
        refreshUpcomingSlots(); // Always refresh slots on startup so they're never stale
    }

    private void initAdmin() {
        String adminEmail = "kalyanakash234@gmail.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .name("Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("1234567890"))
                    .dob(LocalDate.of(1990, 1, 1))
                    .phone("9999999999")
                    .aadhaar("999999999999")
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("Admin user created: {}", adminEmail);
        }
    }

    private Doctor doc(String name, String spec, Doctor.Mode mode, double fee) {
        return Doctor.builder().name(name).specialization(spec).mode(mode).consultationFee(fee).build();
    }

    private void initDoctors() {
        if (doctorRepository.count() > 0) return;

        List<Doctor> doctors = new ArrayList<>();
        doctors.add(doc("Dr. Arjun Sharma",    "General Physician",  Doctor.Mode.ONLINE,  500.0));
        doctors.add(doc("Dr. Priya Nair",       "General Physician",  Doctor.Mode.OFFLINE, 400.0));
        doctors.add(doc("Dr. Ramesh Pillai",    "General Physician",  Doctor.Mode.ONLINE,  450.0));
        doctors.add(doc("Dr. Ravi Kumar",       "Pediatrics",         Doctor.Mode.ONLINE,  600.0));
        doctors.add(doc("Dr. Sunita Patel",     "Pediatrics",         Doctor.Mode.OFFLINE, 550.0));
        doctors.add(doc("Dr. Kavya Reddy",      "Pediatrics",         Doctor.Mode.ONLINE,  580.0));
        doctors.add(doc("Dr. Meera Reddy",      "Dermatology",        Doctor.Mode.ONLINE,  700.0));
        doctors.add(doc("Dr. Kavitha Iyer",     "Dermatology",        Doctor.Mode.OFFLINE, 650.0));
        doctors.add(doc("Dr. Sneha Kulkarni",   "Dermatology",        Doctor.Mode.ONLINE,  680.0));
        doctors.add(doc("Dr. Ananya Singh",     "Gynecology",         Doctor.Mode.ONLINE,  800.0));
        doctors.add(doc("Dr. Lakshmi Devi",     "Gynecology",         Doctor.Mode.OFFLINE, 750.0));
        doctors.add(doc("Dr. Pooja Mehta",      "Gynecology",         Doctor.Mode.ONLINE,  780.0));
        doctors.add(doc("Dr. Vikram Rao",       "Orthopedics",        Doctor.Mode.ONLINE,  900.0));
        doctors.add(doc("Dr. Suresh Babu",      "Orthopedics",        Doctor.Mode.OFFLINE, 850.0));
        doctors.add(doc("Dr. Karthik Menon",    "Orthopedics",        Doctor.Mode.OFFLINE, 870.0));
        doctors.add(doc("Dr. Anil Kapoor",      "Cardiology",         Doctor.Mode.ONLINE,  1200.0));
        doctors.add(doc("Dr. Rajesh Gupta",     "Cardiology",         Doctor.Mode.OFFLINE, 1100.0));
        doctors.add(doc("Dr. Srinivas Rao",     "Cardiology",         Doctor.Mode.ONLINE,  1150.0));
        doctors.add(doc("Dr. Neha Joshi",       "Neurology",          Doctor.Mode.ONLINE,  1000.0));
        doctors.add(doc("Dr. Deepa Krishnan",   "Neurology",          Doctor.Mode.OFFLINE,  950.0));
        doctors.add(doc("Dr. Harish Nair",      "Neurology",          Doctor.Mode.ONLINE,   980.0));
        doctors.add(doc("Dr. Sanjay Verma",     "Ophthalmology",      Doctor.Mode.ONLINE,  700.0));
        doctors.add(doc("Dr. Nalini Shetty",    "Ophthalmology",      Doctor.Mode.OFFLINE, 650.0));
        doctors.add(doc("Dr. Divya Menon",      "Ophthalmology",      Doctor.Mode.ONLINE,  680.0));
        doctors.add(doc("Dr. Mohan Das",        "ENT",                Doctor.Mode.OFFLINE, 600.0));
        doctors.add(doc("Dr. Geeta Sharma",     "ENT",                Doctor.Mode.ONLINE,  620.0));
        doctors.add(doc("Dr. Sunil Tiwari",     "ENT",                Doctor.Mode.OFFLINE, 590.0));
        doctors.add(doc("Dr. Ramesh Iyer",      "Psychiatry",         Doctor.Mode.ONLINE,  1000.0));
        doctors.add(doc("Dr. Smita Desai",      "Psychiatry",         Doctor.Mode.ONLINE,   950.0));
        doctors.add(doc("Dr. Anjali Mishra",    "Psychiatry",         Doctor.Mode.OFFLINE,  900.0));
        doctors.add(doc("Dr. Usha Rani",        "Psychology",         Doctor.Mode.ONLINE,  900.0));
        doctors.add(doc("Dr. Prakash Rao",      "Psychology",         Doctor.Mode.ONLINE,  850.0));
        doctors.add(doc("Dr. Rekha Nair",       "Psychology",         Doctor.Mode.OFFLINE, 800.0));
        doctors.add(doc("Dr. Ganesh Iyer",      "Gastroenterology",   Doctor.Mode.OFFLINE, 800.0));
        doctors.add(doc("Dr. Madhuri Dixit",    "Gastroenterology",   Doctor.Mode.ONLINE,  820.0));
        doctors.add(doc("Dr. Chandra Sekhar",   "Gastroenterology",   Doctor.Mode.OFFLINE, 790.0));

        List<Doctor> saved = doctorRepository.saveAll(doctors);
        log.info("Initialized {} doctors", saved.size());
    }

    /**
     * Runs every startup — seeds slots for today + next 14 days for all doctors.
     * Skips dates that already have slots to avoid duplicates.
     */
    private void refreshUpcomingSlots() {
        List<Doctor> doctors = doctorRepository.findAll();
        if (doctors.isEmpty()) return;

        LocalDate today = LocalDate.now();
        LocalTime[] times = {
            LocalTime.of(9, 0),  LocalTime.of(9, 30),
            LocalTime.of(10, 0), LocalTime.of(10, 30),
            LocalTime.of(11, 0), LocalTime.of(11, 30),
            LocalTime.of(14, 0), LocalTime.of(14, 30),
            LocalTime.of(15, 0), LocalTime.of(15, 30),
            LocalTime.of(16, 0), LocalTime.of(16, 30)
        };

        List<Slot> newSlots = new ArrayList<>();
        for (Doctor doctor : doctors) {
            for (int day = 0; day <= 14; day++) {
                LocalDate date = today.plusDays(day);
                // Check if slots already exist for this doctor+date
                List<Slot> existing = slotRepository.findUpcomingSlots(doctor.getId(), date)
                        .stream()
                        .filter(s -> s.getDate().equals(date))
                        .toList();
                if (existing.isEmpty()) {
                    for (LocalTime time : times) {
                        newSlots.add(Slot.builder()
                                .doctor(doctor)
                                .date(date)
                                .time(time)
                                .isBooked(false)
                                .build());
                    }
                }
            }
        }

        if (!newSlots.isEmpty()) {
            slotRepository.saveAll(newSlots);
            log.info("Refreshed {} new slots for {} doctors (today: {})", newSlots.size(), doctors.size(), today);
        } else {
            log.info("Slots already up to date for all doctors");
        }
    }
}
