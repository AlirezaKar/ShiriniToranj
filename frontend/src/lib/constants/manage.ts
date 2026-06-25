import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";

export type ManageEntity = "product" | "category" | "blog" | "tutorial" | "course";

export const manageCreateItems = [
  {
    entity: "product" as const,
    href: routes.manageProductNew,
    label: fa.manage.newProduct,
    description: fa.manage.newProductDesc,
  },
  {
    entity: "category" as const,
    href: routes.manageCategoryNew,
    label: fa.manage.newCategory,
    description: fa.manage.newCategoryDesc,
  },
  {
    entity: "blog" as const,
    href: routes.manageBlogNew,
    label: fa.manage.newBlog,
    description: fa.manage.newBlogDesc,
  },
  {
    entity: "tutorial" as const,
    href: routes.manageTutorialNew,
    label: fa.manage.newTutorial,
    description: fa.manage.newTutorialDesc,
  },
  {
    entity: "course" as const,
    href: routes.manageCourseNew,
    label: fa.manage.newCourse,
    description: fa.manage.newCourseDesc,
  },
] as const;

export const manageUtilityItems = [
  {
    href: routes.profileBackup,
    label: fa.manage.backup,
    description: fa.manage.backupDesc,
  },
] as const;

export function manageEditRoute(entity: ManageEntity, slug: string): string {
  switch (entity) {
    case "product":
      return routes.manageProductEdit(slug);
    case "category":
      return routes.manageCategoryEdit(slug);
    case "blog":
      return routes.manageBlogEdit(slug);
    case "tutorial":
      return routes.manageTutorialEdit(slug);
    case "course":
      return routes.manageCourseEdit(slug);
  }
}

/** Public page to return to when cancelling an edit form. */
export function manageCancelRoute(entity: ManageEntity, slug: string): string {
  switch (entity) {
    case "product":
      return routes.product(slug);
    case "blog":
      return routes.blogPost(slug);
    case "tutorial":
      return routes.tutorialWatch(slug);
    case "course":
      return routes.course(slug);
    case "category":
      return `${routes.products}?category=${encodeURIComponent(slug)}`;
  }
}

export function manageEditLabel(entity: ManageEntity): string {
  switch (entity) {
    case "product":
      return fa.manage.editProduct;
    case "category":
      return fa.manage.editCategory;
    case "blog":
      return fa.manage.editBlog;
    case "tutorial":
      return fa.manage.editTutorial;
    case "course":
      return fa.manage.editCourse;
  }
}
