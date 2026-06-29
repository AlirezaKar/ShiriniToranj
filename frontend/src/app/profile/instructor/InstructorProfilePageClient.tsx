"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AccountLayout } from "@/components/account/AccountLayout";
import { InstructorProfileHeader } from "@/components/instructor/InstructorProfileHeader";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import Link from "next/link";
import {
  fetchInstructorProfile,
  updateInstructorProfile,
  updateInstructorProfileImages,
} from "@/lib/api/instructors";
import type { InstructorProfile, SocialLink } from "@/types/api";

const PLATFORMS = ["linkedin", "instagram", "telegram", "youtube", "twitter", "website"];

export default function InstructorProfilePageClient() {
  const { token, user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<InstructorProfile | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [biography, setBiography] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const displayName = useMemo(() => {
    const full = `${firstName} ${lastName}`.trim();
    return full || profile?.display_name || user?.username || "";
  }, [firstName, lastName, profile?.display_name, user?.username]);

  const avatarUrl = avatarPreview ?? profile?.avatar ?? null;
  const coverUrl = coverPreview ?? profile?.cover_image ?? null;

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [avatarPreview, coverPreview]);

  useEffect(() => {
    if (authLoading || !token) {
      if (!authLoading) setLoading(false);
      return;
    }
    void fetchInstructorProfile(token)
      .then((data) => {
        setProfile(data);
        setFirstName(data.first_name);
        setLastName(data.last_name);
        setBiography(data.biography);
        setSocialLinks(data.social_links.length ? data.social_links : [{ platform: "instagram", url: "" }]);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [authLoading, token]);

  async function uploadAvatar(file: File) {
    if (!token) return;
    const localPreview = URL.createObjectURL(file);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(localPreview);
    setAvatarBusy(true);
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const updated = await updateInstructorProfileImages(token, formData);
      URL.revokeObjectURL(localPreview);
      setAvatarPreview(null);
      setProfile(updated);
      setMessage(fa.instructor.avatarSaved);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setAvatarBusy(false);
    }
  }

  async function uploadCover(file: File) {
    if (!token) return;
    const localPreview = URL.createObjectURL(file);
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview(localPreview);
    setCoverBusy(true);
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("cover_image", file);
      const updated = await updateInstructorProfileImages(token, formData);
      URL.revokeObjectURL(localPreview);
      setCoverPreview(null);
      setProfile(updated);
      setMessage(fa.instructor.coverSaved);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setCoverBusy(false);
    }
  }

  async function saveDisplayName(nextFirst: string, nextLast: string) {
    setFirstName(nextFirst);
    setLastName(nextLast);
    if (!token) return;
    try {
      const updated = await updateInstructorProfile(token, {
        first_name: nextFirst,
        last_name: nextLast,
        biography: biography.trim(),
        social_links: socialLinks.filter((link) => link.url.trim()),
      });
      setProfile(updated);
      setMessage(fa.instructor.nameSaved);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.common.error);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setMessage("");
    try {
      const updated = await updateInstructorProfile(token, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        biography: biography.trim(),
        social_links: socialLinks.filter((link) => link.url.trim()),
      });
      setProfile(updated);
      setMessage(fa.instructor.profileSaved);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || loading) {
    return (
      <AccountLayout title={fa.instructor.title} subtitle={fa.instructor.subtitle}>
        <p className="text-muted-foreground">{fa.common.loading}</p>
      </AccountLayout>
    );
  }

  if (!user?.is_superuser) {
    return (
      <AccountLayout title={fa.instructor.title} subtitle={fa.instructor.subtitle}>
        <p>{fa.manage.accessDenied}</p>
      </AccountLayout>
    );
  }

  return (
    <AccountLayout title={fa.instructor.title} subtitle={fa.instructor.subtitle}>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href={routes.profileInstructorCourses} className="text-sm text-primary hover:underline">
          {fa.instructor.myCourses}
        </Link>
        {profile ? (
          <Link href={routes.instructor(profile.username)} className="text-sm text-primary hover:underline">
            {fa.instructor.viewProfile}
          </Link>
        ) : null}
      </div>

      <InstructorProfileHeader
        displayName={displayName}
        username={profile?.username ?? user.username}
        avatarUrl={avatarUrl}
        coverUrl={coverUrl}
        firstName={firstName}
        lastName={lastName}
        onNameChange={(nextFirst, nextLast) => void saveDisplayName(nextFirst, nextLast)}
        onAvatarCropped={(file) => void uploadAvatar(file)}
        onCoverCropped={(file) => void uploadCover(file)}
        avatarBusy={avatarBusy}
        coverBusy={coverBusy}
      />

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5 rounded-xl border border-border p-5">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">{fa.instructor.biography}</span>
          <textarea
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{fa.instructor.socialLinks}</legend>
          {socialLinks.map((link, index) => (
            <div key={index} className="flex flex-wrap gap-2">
              <select
                value={link.platform}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, platform: e.target.value } : item)),
                  )
                }
                className="select-themed rounded-lg border border-border px-2 py-2 text-sm"
              >
                {PLATFORMS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
              <input
                type="url"
                value={link.url}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, url: e.target.value } : item)),
                  )
                }
                placeholder={fa.instructor.url}
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                dir="ltr"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSocialLinks((prev) => [...prev, { platform: "website", url: "" }])}
            className="text-sm text-primary hover:underline"
          >
            {fa.instructor.addSocialLink}
          </button>
        </fieldset>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
        >
          {fa.instructor.saveProfile}
        </button>
        {message ? <p className="text-sm text-accent">{message}</p> : null}
      </form>
    </AccountLayout>
  );
}
