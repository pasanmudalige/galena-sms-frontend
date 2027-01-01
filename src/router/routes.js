const routes = [
  // {
  //   path: '/',
  //   component: () => import('layouts/MainLayout.vue'),
  //   children: [{ path: '', component: () => import('pages/IndexPage.vue') }],
  // },
  {
    path: '/',
    component: () => import('layouts/GuestLayout.vue'),
    meta: { authOnly: false, middleware: 'guest' },
    children: [
      { path: 'login', name: 'login', component: () => import('pages/auth/AuthLogin.vue') },
      { path: '', name: 'webpage', component: () => import('pages/auth/WebPage.vue') },
      {
        path: 'student-register',
        name: 'student-register',
        component: () => import('pages/auth/StudentRegister.vue'),
      },
    ],
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { authOnly: true, middleware: 'admin' }, // Allow both
    children: [
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('pages/admin/IndexPage.vue'),
      },
      { path: 'students', component: () => import('pages/admin/StudentsPage.vue') },
      { path: 'classes', component: () => import('pages/admin/ClassesPage.vue') },
      { path: 'enrollments', component: () => import('pages/admin/EnrollmentsPage.vue') },
      { path: 'attendance', component: () => import('pages/admin/AttendancePage.vue') },
      { path: 'online', component: () => import('pages/admin/OnlineClasses.vue') },
      { path: 'payments', component: () => import('pages/admin/PaymentsPage.vue') },
      { path: 'documents', component: () => import('pages/admin/DocumentsPage.vue') },
    ],
  },
  {
    path: '/teacher/quizzes/:id/play',
    component: () => import('pages/teacher/QuizPlayer.vue'),
    meta: { authOnly: true, middleware: 'teacher', title: 'Quiz Programme' },
  },
  {
    path: '/teacher',
    component: () => import('layouts/TeacherLayout.vue'),
    meta: { authOnly: true, middleware: 'teacher' },
    children: [
      { path: 'dashboard', component: () => import('pages/teacher/TeacherDashboard.vue'), meta: { title: 'Dashboard' } },
      { path: 'quizzes', component: () => import('pages/teacher/QuizProgrammes.vue'), meta: { title: 'My Quiz Programmes' } },
      { path: 'quizzes/new', component: () => import('pages/teacher/QuizEditor.vue'), meta: { title: 'Create Quiz Programme' } },
      { path: 'quizzes/:id/edit', component: () => import('pages/teacher/QuizEditor.vue'), meta: { title: 'Edit Quiz Programme' } },
    ],
  },
  {
    path: '/student',
    name: 'student',
    component: () => import('layouts/StudentLayout.vue'),
    meta: { authOnly: true, middleware: 'student' },
    children: [
      {
        path: 'dashboard',
        name: 'student-dashboard',
        component: () => import('pages/student/StudentDashboard.vue'),
      },
      { path: 'classes', component: () => import('pages/student/StudentClasses.vue') },
      { path: 'live', component: () => import('pages/student/LiveClasses.vue') },
      { path: 'attendance', component: () => import('pages/student/StudentAttendance.vue') },
      { path: 'documents', component: () => import('pages/student/StudentDocuments.vue') },
      { path: 'payments', component: () => import('pages/student/StudentPayments.vue') },
      { path: 'profile', component: () => import('pages/student/StudentProfile.vue') },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
