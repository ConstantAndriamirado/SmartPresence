import enrollmentService from '../src/services/enrollment.service.js';

async function test() {
  console.log('--- Test: user with role "teacher" (should be blocked) ---');
  const res1 = await enrollmentService.enrollStudent({ id: 1, role: 'teacher' }, 1, 1);
  console.log('teacher result:', res1);

  console.log('\n--- Test: user with role "admin" enrolling another student (should proceed to DB or next step) ---');
  const res2 = await enrollmentService.enrollStudent({ id: 10, role: 'admin' }, 2, 2);
  console.log('admin enrolling other student result:', res2);

  console.log('\n--- Test: admin attempting to enroll themselves (should be blocked) ---');
  const res3 = await enrollmentService.enrollStudent({ id: 20, role: 'admin' }, 20, 5);
  console.log('admin self-enroll result:', res3);
}

test().catch((e) => {
  console.error('Script error:', e.message || e);
});
