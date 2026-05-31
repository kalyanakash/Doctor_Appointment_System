package com.doctorapp.repository;

import com.doctorapp.model.Doctor;
import com.doctorapp.model.Slot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface SlotRepository extends JpaRepository<Slot, Long> {

    List<Slot> findByDoctorAndDateAndIsBooked(Doctor doctor, LocalDate date, boolean isBooked);

    List<Slot> findByDoctorAndDate(Doctor doctor, LocalDate date);

    @Query("SELECT s FROM Slot s WHERE s.doctor.id = :doctorId AND s.date = :date AND s.isBooked = false")
    List<Slot> findAvailableSlots(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("SELECT s FROM Slot s WHERE s.doctor.id = :doctorId AND s.date >= :fromDate ORDER BY s.date, s.time")
    List<Slot> findUpcomingSlots(@Param("doctorId") Long doctorId, @Param("fromDate") LocalDate fromDate);
}
