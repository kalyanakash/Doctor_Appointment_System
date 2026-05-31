package com.doctorapp.repository;

import com.doctorapp.model.Appointment;
import com.doctorapp.model.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByUserId(Long userId);

    List<Appointment> findByDoctorId(Long doctorId);

    List<Appointment> findByStatus(Appointment.Status status);

    @Query("SELECT a FROM Appointment a WHERE a.slot.date = :date")
    List<Appointment> findBySlotDate(@Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.createdAt BETWEEN :start AND :end")
    List<Appointment> findByCreatedAtBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT a.mode, SUM(a.doctor.consultationFee) FROM Appointment a WHERE a.status != 'CANCELLED' GROUP BY a.mode")
    List<Object[]> getRevenueByMode();

    @Query("SELECT a.doctor.specialization, SUM(a.doctor.consultationFee) FROM Appointment a WHERE a.status != 'CANCELLED' GROUP BY a.doctor.specialization")
    List<Object[]> getRevenueBySpecialization();

    @Query("SELECT a.mode, COUNT(a) FROM Appointment a GROUP BY a.mode")
    List<Object[]> getAppointmentCountByMode();

    @Query("SELECT a.doctor.specialization, COUNT(a) FROM Appointment a GROUP BY a.doctor.specialization")
    List<Object[]> getAppointmentCountBySpecialization();

    @Query("SELECT SUM(a.doctor.consultationFee) FROM Appointment a WHERE a.status != 'CANCELLED'")
    Double getTotalRevenue();

    boolean existsBySlotId(Long slotId);
}
