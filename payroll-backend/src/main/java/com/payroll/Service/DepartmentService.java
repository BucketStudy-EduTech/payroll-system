package com.payroll.Service;



import com.payroll.Entity.Department;
import com.payroll.Repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    @Autowired
    private DepartmentRepository departmentRepository;

    // 1. CREATE / UPDATE
    public Department saveDepartment(Department department) {
        return departmentRepository.save(department);
    }

    // 2. READ ALL
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    // 3. READ BY ID
    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }



    // 4. DELETE
    public void deleteDepartment(Long id) {
        departmentRepository.deleteById(id);
    }
}
