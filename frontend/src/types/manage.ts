export type ManageProductImage = {
  id: number;
  url: string | null;
  alt_text: string | null;
  order: number;
  is_main: boolean;
};

export type ManageCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parent_id: number | null;
  order: number;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

import type { ProductUnitType, ProductWeightOption } from "@/types/api";

export type ManageProduct = {
  id: number;
  title: string;
  en_title: string | null;
  slug: string;
  description: string;
  detailed_description: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  unit_type: ProductUnitType;
  pieces_per_package: number | null;
  weight_options: ProductWeightOption[];
  price: number;
  discounted_price: number | null;
  stock: number;
  is_active: boolean;
  images: ManageProductImage[];
  final_price: number;
  is_on_sale: boolean;
  created_at: string;
};

export type ManageBlogPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  thumbnail_url: string | null;
  is_published: boolean;
  author_name: string;
  published_at: string;
  updated_at: string;
};

export type ManageTutorial = {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail_url: string | null;
  video_url: string;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
};

export type ManageCourseEpisode = {
  id: number;
  lesson_id?: number;
  title: string;
  slug: string;
  order: number;
  video_url: string;
  duration_minutes: number;
  is_preview: boolean;
  description: string;
};

export type ManageCourseLesson = {
  id: number;
  title: string;
  slug: string;
  order: number;
  description: string;
  episodes: ManageCourseEpisode[];
};

export type ManageQuizChoice = {
  id?: number;
  text: string;
  is_correct: boolean;
};

export type ManageQuizQuestion = {
  id?: number;
  text: string;
  order: number;
  choices: ManageQuizChoice[];
};

export type ManageCourseQuiz = {
  id: number;
  title: string;
  passing_score: number;
  questions: ManageQuizQuestion[];
};

export type ManageCourse = {
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor_id: number | null;
  thumbnail_url: string | null;
  level: "beginner" | "intermediate" | "advanced";
  level_label: string;
  is_free: boolean;
  price: number | null;
  allow_video_download?: boolean;
  is_published: boolean;
  lessons: ManageCourseLesson[];
  created_at: string;
};

export type UploadResult = {
  url: string;
  path: string;
};
