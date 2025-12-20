package backend.asset.config;

import backend.asset.entity.*;
import backend.asset.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SessionRepository sessionRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final LocationRepository locationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(RoleRepository roleRepository, UserRepository userRepository,
            CourseRepository courseRepository, SessionRepository sessionRepository,
            EnrollmentRepository enrollmentRepository, TutorProfileRepository tutorProfileRepository,
            LocationRepository locationRepository, PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.tutorProfileRepository = tutorProfileRepository;
        this.locationRepository = locationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Initialize roles
        for (Role.RoleType roleType : Role.RoleType.values()) {
            if (roleRepository.findByName(roleType).isEmpty()) {
                Role role = new Role();
                role.setName(roleType);
                roleRepository.save(role);
                System.out.println("Created role: " + roleType.name());
            }
        }

        // Create sample locations if none exist
        if (locationRepository.count() == 0) {
            createSampleLocations();
        }

        // Create default admin if not exists
        if (!userRepository.existsByUsername("admin")) {
            Role adminRole = roleRepository.findByName(Role.RoleType.ADMIN).orElseThrow();
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@tutorplatform.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setFirstName("System");
            admin.setLastName("Administrator");
            admin.getRoles().add(adminRole);
            userRepository.save(admin);
            System.out.println("Created admin: admin / Admin@123");
        }

        // Create sample tutor with courses if not exists
        if (!userRepository.existsByUsername("tutor")) {
            createSampleTutor();
        }

        // Create sample student with enrollments if not exists
        if (!userRepository.existsByUsername("student")) {
            createSampleStudent();
        }
    }

    private void createSampleLocations() {
        String[][] locations = {
            {"RW01", "Kigali City", "RW0101", "Nyarugenge", "RW010101", "Gitega", "RW01010101", "Akabahizi", "RW0101010101", "Amahoro"},
            {"RW01", "Kigali City", "RW0102", "Gasabo", "RW010201", "Remera", "RW01020101", "Rukiri I", "RW0102010101", "Urugwiro"},
            {"RW02", "Eastern Province", "RW0201", "Rwamagana", "RW020101", "Rwamagana", "RW02010101", "Cyabakamyi", "RW0201010101", "Umucyo"}
        };

        for (String[] loc : locations) {
            Location location = new Location();
            location.setProvinceCode(loc[0]);
            location.setProvinceName(loc[1]);
            location.setDistrictCode(loc[2]);
            location.setDistrictName(loc[3]);
            location.setSectorCode(loc[4]);
            location.setSectorName(loc[5]);
            location.setCellCode(loc[6]);
            location.setCellName(loc[7]);
            location.setVillageCode(loc[8]);
            location.setVillageName(loc[9]);
            locationRepository.save(location);
        }
        System.out.println("Created sample locations");
    }

    private void createSampleTutor() {
        Role tutorRole = roleRepository.findByName(Role.RoleType.TUTOR).orElseThrow();

        User tutor = new User();
        tutor.setUsername("tutor");
        tutor.setEmail("tutor@tutorplatform.com");
        tutor.setPassword(passwordEncoder.encode("Tutor@123"));
        tutor.setFirstName("John");
        tutor.setLastName("Teacher");
        tutor.getRoles().add(tutorRole);
        tutor = userRepository.save(tutor);

        // Create tutor profile
        TutorProfile profile = new TutorProfile();
        profile.setUser(tutor);
        profile.setBio("Experienced tutor with 10+ years in education. Passionate about helping students achieve their goals.");
        profile.setSpecialization("Mathematics, Physics, Computer Science");
        profile.setHourlyRate(new BigDecimal("50.00"));
        profile.setYearsOfExperience(10);
        profile.setEducation("PhD in Mathematics, MIT");
        profile = tutorProfileRepository.save(profile);

        // Create sample courses
        String[][] coursesData = {
            {"Introduction to Mathematics", "Learn the fundamentals of mathematics including algebra, geometry, and calculus.", "Mathematics", "BEGINNER", "99.99", "20"},
            {"Advanced Physics", "Deep dive into quantum mechanics, relativity, and thermodynamics.", "Physics", "ADVANCED", "149.99", "30"},
            {"Web Development Bootcamp", "Full-stack web development with React, Node.js, and databases.", "Computer Science", "INTERMEDIATE", "199.99", "40"},
            {"Data Science Fundamentals", "Introduction to data analysis, machine learning, and Python.", "Data Science", "BEGINNER", "129.99", "25"},
            {"English Literature", "Explore classic and modern literature with critical analysis.", "English", "INTERMEDIATE", "79.99", "15"}
        };

        for (String[] courseData : coursesData) {
            Course course = new Course();
            course.setTitle(courseData[0]);
            course.setDescription(courseData[1]);
            course.setSubject(courseData[2]);
            course.setLevel(courseData[3]);
            course.setPrice(new BigDecimal(courseData[4]));
            course.setDuration(Integer.parseInt(courseData[5]));
            course.setTutor(profile);
            course.setActive(true);
            course = courseRepository.save(course);

            // Create sessions for each course
            for (int i = 1; i <= 3; i++) {
                Session session = new Session();
                session.setTitle(courseData[0] + " - Session " + i);
                session.setDescription("Session " + i + " of " + courseData[0]);
                session.setCourse(course);
                session.setStartTime(LocalDateTime.now().plusDays(i * 7));
                session.setEndTime(LocalDateTime.now().plusDays(i * 7).plusHours(2));
                session.setStatus(Session.SessionStatus.SCHEDULED);
                session.setMeetingLink("https://meet.tutorplatform.com/" + course.getId() + "/session" + i);
                sessionRepository.save(session);
            }
        }
        System.out.println("Created sample tutor: tutor / Tutor@123 with 5 courses and 15 sessions");
    }

    private void createSampleStudent() {
        Role studentRole = roleRepository.findByName(Role.RoleType.STUDENT).orElseThrow();

        User student = new User();
        student.setUsername("student");
        student.setEmail("student@tutorplatform.com");
        student.setPassword(passwordEncoder.encode("Student@123"));
        student.setFirstName("Jane");
        student.setLastName("Learner");
        student.getRoles().add(studentRole);
        student = userRepository.save(student);

        // Enroll student in first 3 courses
        var courses = courseRepository.findAll();
        int count = 0;
        for (Course course : courses) {
            if (count >= 3) break;
            Enrollment enrollment = new Enrollment();
            enrollment.setUser(student);
            enrollment.setCourse(course);
            enrollment.setStatus(Enrollment.EnrollmentStatus.ACTIVE);
            enrollment.setEnrolledAt(LocalDateTime.now().minusDays(count * 5));
            enrollmentRepository.save(enrollment);
            count++;
        }
        System.out.println("Created sample student: student / Student@123 with 3 enrollments");
    }
}
