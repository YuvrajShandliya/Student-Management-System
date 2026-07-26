package com.devworld.schoolManagementSystem.controller;


import com.devworld.schoolManagementSystem.entity.Student;
import com.devworld.schoolManagementSystem.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.RequestEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    @Autowired
    private StudentService studentService;

    @PostMapping("/create")
    public ResponseEntity<Student> createStudent(@RequestBody Student student){
        Student createdStudent = studentService.createStudent(student);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdStudent);
    }
    @GetMapping("/get/{id}")
    public ResponseEntity<Student> getData(@PathVariable Long id){
        Student studentRespo = studentService.getStudent(id);
        if(studentRespo == null){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        return ResponseEntity.status(HttpStatus.OK).body(studentRespo);
    }
    @GetMapping("/getAll")
    public ResponseEntity<List<Student>> getAllData(){
        List<Student> studentList = studentService.getAllStudent();
        if(studentList.isEmpty()){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        return ResponseEntity.status(HttpStatus.OK).body(studentList);
    }
    @PutMapping("/update/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id,@RequestBody Student
                                                 studentRes){
        Student studentRespo = studentService.updateStudent(id,studentRes);
        if(studentRespo == null){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        return ResponseEntity.status(HttpStatus.OK).body(studentRespo);
    }
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Boolean> deleteStudent(@PathVariable Long id){
        Boolean isDeleted =  studentService.deleteStudentById(id);
        if(!isDeleted){
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(true);
    }
    @PatchMapping("/delete-softly/{id}")
    public ResponseEntity<Boolean> deleteStudentSoftly(@PathVariable Long id){
        Boolean isDeleted =  studentService.deleteStudentSoftlyById(id);
        if(!isDeleted){
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(true);
    }
}
