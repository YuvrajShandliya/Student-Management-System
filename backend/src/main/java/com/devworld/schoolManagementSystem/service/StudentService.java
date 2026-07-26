package com.devworld.schoolManagementSystem.service;

import com.devworld.schoolManagementSystem.entity.Student;
import com.devworld.schoolManagementSystem.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    public Student createStudent(Student studentReq) {
        studentReq.setDeleted(false);
        Student studentresp = studentRepository.save(studentReq);
        return studentresp;
    }

    public Student getStudent(Long id) {
        Optional<Student> studentresp = studentRepository.findByIdAndDeletedIsFalse(id);
        if(studentresp.isPresent()){
            return studentresp.get();
        }
        return null;
    }

    public List<Student> getAllStudent() {
        List<Student> studentList =  studentRepository.findByDeletedIsFalse();
        return studentList;
    }

    public Student updateStudent(Long id,Student studentRes) {
        Optional<Student> studentRespo = studentRepository.findByIdAndDeletedIsFalse(id);
        if(studentRespo.isEmpty()){
            return null;
        }
        Student studentToSave = studentRespo.get();
        studentToSave.setName(studentRes.getName());
        studentToSave.setRollno(studentRes.getRollno());
        studentToSave.setEmail(studentRes.getEmail());
        studentToSave.setAge(studentRes.getAge());
        studentToSave.setSubject(studentRes.getSubject());
        studentToSave.setDeleted(false);
        return studentRepository.save(studentToSave);
    }

    public Boolean deleteStudentById(Long id) {
        Optional<Student> studentResp = studentRepository.findById(id);
        if(studentResp.isEmpty()){
            return false;
        }
        studentRepository.deleteById(id);
        return true;
    }

    public Boolean deleteStudentSoftlyById(Long id) {
        Optional<Student> studentResp = studentRepository.findByIdAndDeletedIsFalse(id);
        if(studentResp.isEmpty()){
            return false;
        }
        Student studentToSave = studentResp.get();
        studentToSave.setDeleted(true);
        studentRepository.save(studentToSave);
        return true;
    }
}
