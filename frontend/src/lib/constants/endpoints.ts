import { encodeSlug } from "@/lib/constants/config";

export const endpoints = {
  categories: "/api/categories/",
  products: "/api/products/",
  product: (slug: string) => `/api/products/${encodeSlug(slug)}/`,
  productStock: (slug: string) => `/api/products/${encodeSlug(slug)}/stock/`,
  productRelated: (slug: string) => `/api/products/${encodeSlug(slug)}/related/`,
  blog: "/api/blog/",
  blogPost: (slug: string) => `/api/blog/${encodeSlug(slug)}/`,
  blogComments: (slug: string) => `/api/blog/${encodeSlug(slug)}/comments/`,
  productComments: (slug: string) => `/api/products/${encodeSlug(slug)}/comments/`,
  tutorials: "/api/tutorials/",
  tutorial: (slug: string) => `/api/tutorials/${encodeSlug(slug)}/`,
  courses: "/api/courses/",
  course: (slug: string) => `/api/courses/${encodeSlug(slug)}/`,
  courseEnroll: (slug: string) => `/api/courses/${encodeSlug(slug)}/enroll/`,
  courseFiles: (slug: string) => `/api/courses/${encodeSlug(slug)}/files/`,
  courseReview: (slug: string) => `/api/courses/${encodeSlug(slug)}/reviews/`,
  courseMyReview: (slug: string) => `/api/courses/${encodeSlug(slug)}/reviews/mine/`,
  courseReport: (slug: string) => `/api/courses/${encodeSlug(slug)}/report/`,
  lessonQuiz: (courseSlug: string, lessonSlug: string) =>
    `/api/courses/${encodeSlug(courseSlug)}/lessons/${encodeSlug(lessonSlug)}/quiz/`,
  lessonQuizSubmit: (courseSlug: string, lessonSlug: string) =>
    `/api/courses/${encodeSlug(courseSlug)}/lessons/${encodeSlug(lessonSlug)}/quiz/submit/`,
  lessonQuizAttempts: (courseSlug: string, lessonSlug: string) =>
    `/api/courses/${encodeSlug(courseSlug)}/lessons/${encodeSlug(lessonSlug)}/quiz/attempts/`,
  instructor: (username: string) => `/api/instructors/${encodeURIComponent(username)}/`,
  instructorCourses: (username: string) =>
    `/api/instructors/${encodeURIComponent(username)}/courses/`,
  instructorProfile: "/api/instructor/profile/",
  instructorUsers: "/api/instructor/users/",
  authLogin: "/api/auth/login/",
  authRegister: "/api/auth/register/",
  authForgotPassword: "/api/auth/forgot-password/",
  authResetPassword: "/api/auth/reset-password/",
  authLogout: "/api/auth/logout/",
  authMe: "/api/auth/me/",
  meCourseEnrollments: "/api/me/course-enrollments/",
  wallet: "/api/wallet/",
  walletTransactions: "/api/wallet/transactions/",
  walletTopUp: "/api/wallet/top-up/",
  walletPayOrder: (orderId: number) => `/api/wallet/pay-order/${orderId}/`,
  cart: "/api/cart/",
  cartItems: "/api/cart/items/",
  cartItem: (itemId: number) => `/api/cart/items/${itemId}/`,
  cartItemRemove: (itemId: number) => `/api/cart/items/${itemId}/remove/`,
  cartMerge: "/api/cart/merge/",
  checkout: "/api/checkout/",
  orders: "/api/orders/",
  order: (id: number) => `/api/orders/${id}/`,
  addresses: "/api/addresses/",
  address: (id: number) => `/api/addresses/${id}/`,
  adminBackups: "/api/admin/backups/",
  manageUploadImage: "/api/manage/upload/image/",
  manageUploadVideo: "/api/manage/upload/video/",
  manageCategories: "/api/manage/categories/",
  manageCategory: (slug: string) => `/api/manage/categories/${encodeSlug(slug)}/`,
  manageProducts: "/api/manage/products/",
  manageProduct: (slug: string) => `/api/manage/products/${encodeSlug(slug)}/`,
  manageProductImages: (slug: string) => `/api/manage/products/${encodeSlug(slug)}/images/`,
  manageProductImage: (slug: string, imageId: number) =>
    `/api/manage/products/${encodeSlug(slug)}/images/${imageId}/`,
  manageProductWeightOptions: (slug: string) =>
    `/api/manage/products/${encodeSlug(slug)}/weight-options/`,
  manageProductWeightOption: (slug: string, optionId: number) =>
    `/api/manage/products/${encodeSlug(slug)}/weight-options/${optionId}/`,
  manageBlog: "/api/manage/blog/",
  manageBlogPost: (slug: string) => `/api/manage/blog/${encodeSlug(slug)}/`,
  manageTutorials: "/api/manage/tutorials/",
  manageTutorial: (slug: string) => `/api/manage/tutorials/${encodeSlug(slug)}/`,
  manageCourses: "/api/manage/courses/",
  manageCourse: (slug: string) => `/api/manage/courses/${encodeSlug(slug)}/`,
  manageCourseEpisodes: (slug: string) => `/api/manage/courses/${encodeSlug(slug)}/episodes/`,
  manageCourseEpisode: (courseSlug: string, episodeSlug: string) =>
    `/api/manage/courses/${encodeSlug(courseSlug)}/episodes/${encodeSlug(episodeSlug)}/`,
  manageCourseLessons: (slug: string) => `/api/manage/courses/${encodeSlug(slug)}/lessons/`,
  manageCourseLesson: (courseSlug: string, lessonSlug: string) =>
    `/api/manage/courses/${encodeSlug(courseSlug)}/lessons/${encodeSlug(lessonSlug)}/`,
  manageLessonQuiz: (courseSlug: string, lessonSlug: string) =>
    `/api/manage/courses/${encodeSlug(courseSlug)}/lessons/${encodeSlug(lessonSlug)}/quiz/`,
  manageCourseEnrollments: (slug: string) => `/api/manage/courses/${encodeSlug(slug)}/enrollments/`,
} as const;

/** Detail pages — short ISR; paired with React cache() in server-cache.ts */
export const detailFetchOptions = {
  revalidate: 120,
};
