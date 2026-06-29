export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parent: number | null;
  order: number;
  image: string | null;
};

export type ProductUnitType = "piece" | "weight";

export type ProductWeightOption = {
  id: number;
  quantity: number;
  display_order: number;
  display_label: string;
};

export type ProductListItem = {
  id: number;
  title: string;
  slug: string;
  unit_type: ProductUnitType;
  unit_type_label?: string;
  pieces_per_package: number | null;
  weight_options: ProductWeightOption[];
  price: number;
  discounted_price: number | null;
  final_price: number;
  is_on_sale: boolean;
  stock: number;
  category_name: string;
  category_slug: string;
  main_image: string | null;
};

export type ProductStockSnapshot = {
  slug: string;
  unit_type: ProductUnitType;
  stock: number;
  weight_options: ProductWeightOption[];
};

export type ProductDetail = ProductListItem & {
  description: string;
  detailed_description: string;
  en_title: string | null;
  category: Category;
  images: { id: number; url: string | null; alt_text: string | null; is_main: boolean }[];
  comments: {
    id: number;
    user_name: string;
    is_staff: boolean;
    title: string | null;
    text: string;
    rating: number;
    is_verified_buyer: boolean;
    created_at: string;
    replies: ThreadComment[];
  }[];
  created_at: string;
};

export type BlogPostListItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  thumbnail: string | null;
  published_at: string;
  comment_count: number;
  author_name: string;
};

export type ThreadComment = {
  id: number;
  user_name: string;
  is_staff: boolean;
  text: string;
  created_at: string;
  rating?: number;
  is_verified_buyer?: boolean;
  replies: ThreadComment[];
};

export type BlogPostDetail = BlogPostListItem & {
  body: string;
  updated_at: string;
  comments: ThreadComment[];
};

export type BlogComment = ThreadComment;

export type Tutorial = {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail: string | null;
  video_url: string;
  duration_minutes: number;
  created_at: string;
};

export type SocialLink = {
  platform: string;
  url: string;
};

export type InstructorBrief = {
  id: number;
  username: string;
  display_name: string;
  biography: string;
  avatar: string | null;
};

export type InstructorProfile = InstructorBrief & {
  first_name: string;
  last_name: string;
  cover_image: string | null;
  social_links: SocialLink[];
  course_count: number;
  student_count: number;
  courses?: CourseListItem[];
};

export type CourseLesson = {
  id: number;
  title: string;
  slug: string;
  order: number;
  description: string;
  episodes: CourseEpisode[];
  has_quiz: boolean;
};

export type QuizChoice = {
  id: number;
  text: string;
};

export type QuizQuestion = {
  id: number;
  text: string;
  order: number;
  choices: QuizChoice[];
};

export type CourseQuiz = {
  id: number;
  title: string;
  passing_score: number;
  questions: QuizQuestion[];
};

export type QuizAttempt = {
  id: number;
  score: number;
  passed: boolean;
  submitted_at: string;
};

export type CourseEpisode = {
  id: number;
  title: string;
  slug: string;
  order: number;
  can_watch: boolean;
  video_url: string | null;
  video_download_url: string | null;
  duration_minutes: number;
  is_preview: boolean;
  description: string;
};

export type CourseListItem = {
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor: InstructorBrief | null;
  instructor_name: string;
  thumbnail: string | null;
  level: string;
  level_label: string;
  is_free: boolean;
  price: number | null;
  allow_video_download: boolean;
  episode_count: number;
  lesson_count?: number;
  total_duration_minutes: number;
  first_episode_slug: string | null;
  is_enrolled: boolean;
  average_rating: number | null;
  review_count: number;
  enrollment_count: number;
  created_at: string;
};

export type CourseReview = {
  id: number;
  rating: number;
  text: string;
  user_name: string;
  is_approved: boolean;
  created_at: string;
};

export type CourseFile = {
  id: number;
  title: string;
  url: string | null;
  filename: string;
  content_type: string;
  order: number;
  episode_slug: string | null;
  created_at: string;
};

export type CourseDetail = CourseListItem & {
  lessons: CourseLesson[];
  reviews?: CourseReview[];
  /** @deprecated Legacy API — use lessons[].episodes */
  episodes?: CourseEpisode[];
};

/** Ensure lessons[] exists (handles stale cache / legacy API with top-level episodes). */
export function normalizeCourseDetail(
  course: CourseDetail & { episodes?: CourseEpisode[] },
): CourseDetail {
  if (Array.isArray(course.lessons)) {
    return {
      ...course,
      lessons: course.lessons.map((lesson) => ({
        ...lesson,
        episodes: lesson.episodes ?? [],
      })),
    };
  }
  if (Array.isArray(course.episodes) && course.episodes.length > 0) {
    return {
      ...course,
      lessons: [
        {
          id: 0,
          title: "فصل اول",
          slug: "chapter-1",
          order: 0,
          description: "",
          episodes: course.episodes,
          has_quiz: false,
        },
      ],
    };
  }
  return { ...course, lessons: [] };
}

/** Flat episode list across all lessons (UI helper). */
export function flattenCourseEpisodes(
  course: Pick<CourseDetail, "lessons"> & { episodes?: CourseEpisode[] },
): CourseEpisode[] {
  const normalized = normalizeCourseDetail(course as CourseDetail);
  return normalized.lessons.flatMap((lesson) => lesson.episodes ?? []);
}

/** First episode slug suitable for the watch player. */
export function getDefaultWatchEpisodeSlug(
  course: Pick<CourseDetail, "lessons" | "first_episode_slug"> & { episodes?: CourseEpisode[] },
): string | null {
  const episodes = flattenCourseEpisodes(course);
  const watchable = episodes.find((episode) => episode.can_watch);
  if (watchable) return watchable.slug;
  if (episodes[0]) return episodes[0].slug;
  return course.first_episode_slug ?? null;
}

export function findCourseEpisode(
  course: Pick<CourseDetail, "lessons"> & { episodes?: CourseEpisode[] },
  episodeSlug: string,
): CourseEpisode | null {
  return flattenCourseEpisodes(course).find((episode) => episode.slug === episodeSlug) ?? null;
}

/** Strip HTML for short intro excerpts. */
export function courseDescriptionExcerpt(html: string, maxLength = 160): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}…`;
}

export type Wallet = {
  balance: number;
  pending_top_up: number;
  updated_at: string;
};

export type WalletTransaction = {
  id: number;
  tx_type: string;
  tx_type_label: string;
  amount: number;
  balance_after: number;
  status: string;
  status_label: string;
  description: string;
  reference_code: string;
  created_at: string;
};

export type SupportMessage = {
  id: number;
  body: string;
  is_staff: boolean;
  author_name: string;
  created_at: string;
};

export type SupportThread = {
  id: number;
  subject: string;
  source: string;
  status: string;
  messages: SupportMessage[];
  updated_at: string;
};

export type CartLine = {
  id: number;
  product: ProductListItem;
  weight_option: ProductWeightOption | null;
  quantity: number;
  line_total: number;
};

export type Cart = {
  items: CartLine[];
  item_count: number;
  total_price: number;
};

export type Address = {
  id: number;
  title: string;
  province: string;
  city: string;
  postal_address: string;
  postal_code: string;
  receiver_name: string;
  receiver_phone: string;
  is_default: boolean;
  created_at: string;
};

export type OrderListItem = {
  id: number;
  status: string;
  status_label: string;
  total_price: number;
  is_paid: boolean;
  tracking_code: string | null;
  item_count: number;
  created_at: string;
};

export type OrderDetail = OrderListItem & {
  items: {
    id: number;
    product: number;
    product_title: string;
    product_slug: string;
    price: number;
    quantity: number;
    unit_type: ProductUnitType;
    weight_option_label: string;
    pieces_per_kg: number | null;
    line_total: number;
  }[];
  address: Address;
  customer_notes?: string;
};
