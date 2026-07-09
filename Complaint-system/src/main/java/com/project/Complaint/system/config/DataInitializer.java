package com.project.Complaint.system.config;

import com.project.Complaint.system.model.Category;
import com.project.Complaint.system.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) throws Exception {
        // Initialize categories if they don't exist
        if (categoryRepository.count() == 0) {
            categoryRepository.save(new Category("Road Damage", "Potholes, cracks, damaged roads", 8));
            categoryRepository.save(new Category("Street Lights", "Non-functional or damaged street lights", 5));
            categoryRepository.save(new Category("Garbage", "Waste management issues", 6));
            categoryRepository.save(new Category("Water Supply", "Water leakage, supply issues", 9));
            categoryRepository.save(new Category("Drainage", "Blocked drains, sewage issues", 7));

            System.out.println("✅ Categories initialized");
        }
    }
}