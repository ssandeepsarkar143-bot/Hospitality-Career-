#!/usr/bin/env python3
"""
Hospitality Careers Backend API Testing Suite
Tests all backend endpoints including auth, jobs, applications, memberships, and candidates.
"""

import requests
import json
import time
from datetime import datetime
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://recruit-hospitality.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# Test session token (created in MongoDB)
TEST_SESSION_TOKEN = "test_session_1775409508207"
TEST_USER_ID = "test-user-1775409508207"

class APITester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.failed_tests = []
        
    def log_test(self, test_name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        
        if not success:
            self.failed_tests.append(result)
            
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"    {details}")
        if not success and response_data:
            print(f"    Response: {response_data}")
        print()

    def test_public_jobs_api(self):
        """Test public jobs endpoints (no auth required)"""
        print("=== Testing Public Jobs API ===")
        
        # Test GET /api/jobs
        try:
            response = self.session.get(f"{API_BASE}/jobs")
            if response.status_code == 200:
                jobs = response.json()
                if isinstance(jobs, list) and len(jobs) > 0:
                    self.log_test("GET /api/jobs", True, f"Retrieved {len(jobs)} jobs")
                    
                    # Test job structure
                    job = jobs[0]
                    required_fields = ["job_id", "title", "hotel_name", "location", "department", "salary"]
                    missing_fields = [field for field in required_fields if field not in job]
                    
                    if not missing_fields:
                        self.log_test("Job data structure", True, "All required fields present")
                    else:
                        self.log_test("Job data structure", False, f"Missing fields: {missing_fields}")
                        
                    # Store a job ID for later tests
                    self.test_job_id = job["job_id"]
                else:
                    self.log_test("GET /api/jobs", False, "No jobs returned or invalid format")
            else:
                self.log_test("GET /api/jobs", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/jobs", False, f"Exception: {str(e)}")

        # Test GET /api/jobs with department filter
        try:
            response = self.session.get(f"{API_BASE}/jobs?department=F%26B%20Service")
            if response.status_code == 200:
                jobs = response.json()
                if isinstance(jobs, list):
                    fb_jobs = [job for job in jobs if job.get("department") == "F&B Service"]
                    self.log_test("GET /api/jobs?department=F&B Service", True, f"Retrieved {len(fb_jobs)} F&B jobs")
                else:
                    self.log_test("GET /api/jobs?department=F&B Service", False, "Invalid response format")
            else:
                self.log_test("GET /api/jobs?department=F&B Service", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("GET /api/jobs?department=F&B Service", False, f"Exception: {str(e)}")

        # Test GET /api/jobs/{job_id}
        if hasattr(self, 'test_job_id'):
            try:
                response = self.session.get(f"{API_BASE}/jobs/{self.test_job_id}")
                if response.status_code == 200:
                    job = response.json()
                    if job.get("job_id") == self.test_job_id:
                        self.log_test("GET /api/jobs/{job_id}", True, "Retrieved specific job successfully")
                    else:
                        self.log_test("GET /api/jobs/{job_id}", False, "Job ID mismatch")
                else:
                    self.log_test("GET /api/jobs/{job_id}", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("GET /api/jobs/{job_id}", False, f"Exception: {str(e)}")

    def test_cloudinary_signature(self):
        """Test Cloudinary signature generation (no auth required)"""
        print("=== Testing Cloudinary Signature API ===")
        
        try:
            response = self.session.get(f"{API_BASE}/cloudinary/signature?resource_type=image&folder=uploads")
            if response.status_code == 200:
                data = response.json()
                required_fields = ["signature", "timestamp", "cloud_name", "api_key"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    self.log_test("GET /api/cloudinary/signature", True, "All required fields present")
                else:
                    self.log_test("GET /api/cloudinary/signature", False, f"Missing fields: {missing_fields}")
            else:
                self.log_test("GET /api/cloudinary/signature", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/cloudinary/signature", False, f"Exception: {str(e)}")

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("=== Testing Auth Endpoints ===")
        
        # Test GET /api/auth/me with Bearer token
        try:
            headers = {"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
            response = self.session.get(f"{API_BASE}/auth/me", headers=headers)
            if response.status_code == 200:
                user = response.json()
                if user.get("user_id") == TEST_USER_ID:
                    self.log_test("GET /api/auth/me (Bearer)", True, "User authenticated successfully")
                else:
                    self.log_test("GET /api/auth/me (Bearer)", False, "User ID mismatch")
            else:
                self.log_test("GET /api/auth/me (Bearer)", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/auth/me (Bearer)", False, f"Exception: {str(e)}")

        # Test GET /api/auth/me without token (should fail)
        try:
            response = self.session.get(f"{API_BASE}/auth/me")
            if response.status_code == 401:
                self.log_test("GET /api/auth/me (no auth)", True, "Correctly rejected unauthenticated request")
            else:
                self.log_test("GET /api/auth/me (no auth)", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            self.log_test("GET /api/auth/me (no auth)", False, f"Exception: {str(e)}")

        # Test POST /api/auth/logout
        try:
            headers = {"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
            response = self.session.post(f"{API_BASE}/auth/logout", headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_test("POST /api/auth/logout", True, "Logout successful")
                else:
                    self.log_test("POST /api/auth/logout", False, "Logout failed")
            else:
                self.log_test("POST /api/auth/logout", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("POST /api/auth/logout", False, f"Exception: {str(e)}")

    def test_protected_job_creation(self):
        """Test job creation (requires auth)"""
        print("=== Testing Protected Job Creation ===")
        
        # Recreate session since we logged out
        self.recreate_test_session()
        
        job_data = {
            "hotel_name": "Test Hotel",
            "contact_person": "Test Manager",
            "phone": "+91 9876543210",
            "email": "test@testhotel.com",
            "title": "Test Position",
            "department": "F&B Service",
            "location": "Test City",
            "salary": "₹25,000 - ₹30,000",
            "experience": "2-4 Years",
            "vacancies": 2,
            "accommodation_food": True,
            "description": "Test job description"
        }
        
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/jobs", json=job_data, headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("job_id"):
                    self.log_test("POST /api/jobs (authenticated)", True, f"Job created: {data['job_id']}")
                    self.created_job_id = data["job_id"]
                else:
                    self.log_test("POST /api/jobs (authenticated)", False, "Invalid response format")
            else:
                self.log_test("POST /api/jobs (authenticated)", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/jobs (authenticated)", False, f"Exception: {str(e)}")

        # Test job creation without auth (should fail)
        try:
            response = self.session.post(f"{API_BASE}/jobs", json=job_data)
            if response.status_code == 401:
                self.log_test("POST /api/jobs (no auth)", True, "Correctly rejected unauthenticated request")
            else:
                self.log_test("POST /api/jobs (no auth)", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            self.log_test("POST /api/jobs (no auth)", False, f"Exception: {str(e)}")

    def test_application_submission(self):
        """Test job application submission"""
        print("=== Testing Application Submission ===")
        
        if not hasattr(self, 'test_job_id'):
            self.log_test("Application submission", False, "No job ID available for testing")
            return
            
        app_data = {
            "job_id": self.test_job_id,
            "full_name": "Rajesh Kumar",
            "phone": "+91 9876543210",
            "email": "rajesh.kumar@example.com",
            "address_line1": "123 Test Street",
            "pincode": "110001",
            "experience": "2-4 Years",
            "working_status": "Currently Working",
            "organization_name": "Previous Hotel",
            "current_ctc": "22000",
            "expected_ctc": "28000",
            "notice_period": "30 Days",
            "cv_url": "https://res.cloudinary.com/test/raw/upload/test_cv.pdf"
        }
        
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/applications", json=app_data, headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("application_id"):
                    self.log_test("POST /api/applications", True, f"Application submitted: {data['application_id']}")
                else:
                    self.log_test("POST /api/applications", False, "Invalid response format")
            else:
                self.log_test("POST /api/applications", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/applications", False, f"Exception: {str(e)}")

        # Test duplicate application (should fail)
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/applications", json=app_data, headers=headers)
            if response.status_code == 400:
                self.log_test("POST /api/applications (duplicate)", True, "Correctly rejected duplicate application")
            else:
                self.log_test("POST /api/applications (duplicate)", False, f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_test("POST /api/applications (duplicate)", False, f"Exception: {str(e)}")

        # Test application without auth (should fail)
        try:
            response = self.session.post(f"{API_BASE}/applications", json=app_data)
            if response.status_code == 401:
                self.log_test("POST /api/applications (no auth)", True, "Correctly rejected unauthenticated request")
            else:
                self.log_test("POST /api/applications (no auth)", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            self.log_test("POST /api/applications (no auth)", False, f"Exception: {str(e)}")

    def test_membership_submission(self):
        """Test membership payment submission"""
        print("=== Testing Membership Submission ===")
        
        membership_data = {
            "full_name": "Test User",
            "phone": "+91 9876543210",
            "email": "test.user@example.com",
            "city": "Mumbai",
            "payment_method": "UPI",
            "utr_number": "123456789012",
            "payment_screenshot_url": "https://res.cloudinary.com/test/image/upload/payment_screenshot.jpg"
        }
        
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/memberships", json=membership_data, headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("membership_id"):
                    self.log_test("POST /api/memberships", True, f"Membership submitted: {data['membership_id']}")
                else:
                    self.log_test("POST /api/memberships", False, "Invalid response format")
            else:
                self.log_test("POST /api/memberships", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/memberships", False, f"Exception: {str(e)}")

        # Test membership without auth (should fail)
        try:
            response = self.session.post(f"{API_BASE}/memberships", json=membership_data)
            if response.status_code == 401:
                self.log_test("POST /api/memberships (no auth)", True, "Correctly rejected unauthenticated request")
            else:
                self.log_test("POST /api/memberships (no auth)", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            self.log_test("POST /api/memberships (no auth)", False, f"Exception: {str(e)}")

    def test_candidates_api(self):
        """Test candidate profiles API"""
        print("=== Testing Candidates API ===")
        
        try:
            headers = {"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
            response = self.session.get(f"{API_BASE}/candidates", headers=headers)
            if response.status_code == 200:
                data = response.json()
                if "candidates" in data and "has_access" in data:
                    candidates = data["candidates"]
                    has_access = data["has_access"]
                    self.log_test("GET /api/candidates", True, f"Retrieved {len(candidates)} candidates, access: {has_access}")
                    
                    # Check if contact info is hidden for non-members
                    if not has_access and candidates:
                        candidate = candidates[0]
                        if candidate.get("email") is None and candidate.get("phone") is None:
                            self.log_test("Candidate access control", True, "Contact info correctly hidden for non-members")
                        else:
                            self.log_test("Candidate access control", False, "Contact info not properly hidden")
                else:
                    self.log_test("GET /api/candidates", False, "Invalid response format")
            else:
                self.log_test("GET /api/candidates", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/candidates", False, f"Exception: {str(e)}")

        # Test candidates without auth (should fail)
        try:
            response = self.session.get(f"{API_BASE}/candidates")
            if response.status_code == 401:
                self.log_test("GET /api/candidates (no auth)", True, "Correctly rejected unauthenticated request")
            else:
                self.log_test("GET /api/candidates (no auth)", False, f"Expected 401, got {response.status_code}")
        except Exception as e:
            self.log_test("GET /api/candidates (no auth)", False, f"Exception: {str(e)}")

    def test_data_validation(self):
        """Test data validation and error handling"""
        print("=== Testing Data Validation ===")
        
        # Test invalid email in application
        invalid_app_data = {
            "job_id": getattr(self, 'test_job_id', 'test_job'),
            "full_name": "Test User",
            "phone": "+91 9876543210",
            "email": "invalid-email",  # Invalid email
            "address_line1": "123 Test Street",
            "pincode": "110001",
            "experience": "2-4 Years",
            "working_status": "Currently Working",
            "organization_name": "Test Org",
            "current_ctc": "20000",
            "expected_ctc": "25000",
            "notice_period": "30 Days",
            "cv_url": "https://test.com/cv.pdf"
        }
        
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/applications", json=invalid_app_data, headers=headers)
            if response.status_code == 422:  # Validation error
                self.log_test("Data validation (invalid email)", True, "Correctly rejected invalid email")
            else:
                self.log_test("Data validation (invalid email)", False, f"Expected 422, got {response.status_code}")
        except Exception as e:
            self.log_test("Data validation (invalid email)", False, f"Exception: {str(e)}")

        # Test missing required fields
        incomplete_job_data = {
            "hotel_name": "Test Hotel",
            # Missing required fields
        }
        
        try:
            headers = {
                "Authorization": f"Bearer {TEST_SESSION_TOKEN}",
                "Content-Type": "application/json"
            }
            response = self.session.post(f"{API_BASE}/jobs", json=incomplete_job_data, headers=headers)
            if response.status_code == 422:  # Validation error
                self.log_test("Data validation (missing fields)", True, "Correctly rejected incomplete data")
            else:
                self.log_test("Data validation (missing fields)", False, f"Expected 422, got {response.status_code}")
        except Exception as e:
            self.log_test("Data validation (missing fields)", False, f"Exception: {str(e)}")

    def recreate_test_session(self):
        """Recreate test session after logout"""
        import subprocess
        result = subprocess.run([
            "mongosh", "--eval", f"""
            use('test_database');
            var userId = '{TEST_USER_ID}';
            var sessionToken = '{TEST_SESSION_TOKEN}';
            db.user_sessions.insertOne({{
              user_id: userId,
              session_token: sessionToken,
              expires_at: new Date(Date.now() + 7*24*60*60*1000),
              created_at: new Date()
            }});
            """
        ], capture_output=True, text=True)

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Hospitality Careers Backend API Tests")
        print(f"Testing against: {BASE_URL}")
        print(f"Test session: {TEST_SESSION_TOKEN}")
        print("=" * 60)
        
        # Run test suites
        self.test_public_jobs_api()
        self.test_cloudinary_signature()
        self.test_auth_endpoints()
        self.test_protected_job_creation()
        self.test_application_submission()
        self.test_membership_submission()
        self.test_candidates_api()
        self.test_data_validation()
        
        # Print summary
        print("=" * 60)
        print("🏁 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([t for t in self.test_results if t["success"]])
        failed_tests = len(self.failed_tests)
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        print("\n" + "=" * 60)
        return failed_tests == 0

if __name__ == "__main__":
    tester = APITester()
    success = tester.run_all_tests()
    exit(0 if success else 1)