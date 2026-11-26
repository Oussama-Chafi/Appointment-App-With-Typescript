import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type SubmitEvent,
} from "react";
import Field from "./Field";
import inputClass from "./InputClassForm";
import type {
  UpdateUserPayload,
  User,
  UserEditFormProps,
  UserFormErrors,
  UserFormValues,
} from "../types/app";
import { Camera } from "lucide-react";

interface SectionProps {
  title: string;
  children: ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <div className="mt-8">
    <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
      {title}
    </h3>
    <div className="mt-1 divide-y divide-slate-200 dark:divide-slate-700">
      {children}
    </div>
  </div>
);

const MAX_AVATAR_SIZE = 8 * 1024 * 1024; // 8 MB
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const todayISO = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const validate = (values: UserFormValues): UserFormErrors => {
  const errors: UserFormErrors = {};
  if (!values.first_name.trim()) errors.first_name = "First name is required.";
  if (!values.last_name.trim()) errors.last_name = "Last name is required.";
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_REGEX.test(values.email.trim()))
    errors.email = "Enter a valid email.";
  if (values.birthday && values.birthday > todayISO())
    errors.birthday = "Birthday can't be in the future.";
  return errors;
};

const toFormValues = (user: User): UserFormValues => ({
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  phone: user.phone ?? "",
  address: user.address ?? "",
  gender: user.gender ?? "",
  birthday: user.birthday ?? "",
});

const buildPayload = (
  initial: UserFormValues,
  values: UserFormValues,
  avatarFile: File | null,
): UpdateUserPayload => {
  const payload: UpdateUserPayload = {};
  if (values.first_name.trim() !== initial.first_name.trim())
    payload.first_name = values.first_name.trim();
  if (values.last_name.trim() !== initial.last_name.trim())
    payload.last_name = values.last_name.trim();
  if (values.email.trim() !== initial.email.trim())
    payload.email = values.email.trim();
  if (values.phone.trim() !== initial.phone.trim())
    payload.phone = values.phone.trim();
  if (values.address.trim() !== initial.address.trim())
    payload.address = values.address.trim();
  if (values.gender !== initial.gender) payload.gender = values.gender || null;
  if (values.birthday !== initial.birthday) payload.birthday = values.birthday;
  if (avatarFile) payload.avatar = avatarFile;
  return payload;
};

const getErrorMessage = (err: unknown): string => {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Something went wrong. Please try again.";
};

interface AvatarProps {
  src: string;
  children: ReactNode;
}

const Avatar = ({ src, children }: AvatarProps) => (
  <div className="relative h-24 w-24 shrink-0">
    {src ? (
      <img
        src={src}
        alt=""
        className="h-24 w-24 rounded-full bg-(--primary-color) object-cover"
      />
    ) : (
      <div
        aria-hidden="true"
        className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-3xl font-semibold dark:bg-slate-700"
      ></div>
    )}
    {children}
  </div>
);

const buttonBase =
  "cursor-pointer rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50";

const UserEditForm = ({ user, onSave, onCancel }: UserEditFormProps) => {
  const initial = toFormValues(user);
  const [values, setValues] = useState<UserFormValues>(initial);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<UserFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  // Preview of the chosen photo (released when it changes or the form closes)
  const previewUrl = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : null),
    [avatarFile],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError(null);
  };

  const handleAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, avatar: "Choose a JPG or PNG image." }));
    } else if (file.size > MAX_AVATAR_SIZE) {
      setErrors((prev) => ({
        ...prev,
        avatar: "The image must be 2 MB or smaller.",
      }));
    } else {
      setAvatarFile(file);
      setErrors((prev) => ({ ...prev, avatar: undefined }));
    }
    e.target.value = ""; // lets the user pick the same file again
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    const payload = buildPayload(initial, values, avatarFile);
    if (Object.keys(payload).length === 0) {
      setServerError("You haven't changed anything.");
      return;
    }

    setIsSaving(true);
    try {
      await onSave(payload);
      // On success the parent closes the form, so there is nothing else to do
    } catch (err) {
      setServerError(getErrorMessage(err));
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-wrap items-center gap-5">
        <Avatar src={previewUrl ?? user.avatar}>
          <button
            type="button"
            aria-label="Change photo"
            onClick={() => fileInput.current?.click()}
            className="absolute -bottom-0.5 -right-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white shadow-sm transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <Camera aria-hidden="true" className="h-4 w-4" />
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg"
            onChange={handleAvatar}
            className="sr-only"
            tabIndex={-1}
          />
        </Avatar>

        <div className="min-w-44 flex-1">
          <p className="text-lg font-semibold">Edit profile</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            JPG or PNG, up to 2 MB.
          </p>
          {errors.avatar && (
            <p
              role="alert"
              className="mt-1.5 text-sm text-red-600 dark:text-red-400"
            >
              {errors.avatar}
            </p>
          )}
        </div>
      </div>

      {serverError && (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </p>
      )}

      <Section title="Name">
        <Field id="first_name" label="First name" error={errors.first_name}>
          <input
            id="first_name"
            name="first_name"
            value={values.first_name}
            onChange={handleChange}
            aria-invalid={!!errors.first_name}
            className={inputClass(!!errors.first_name)}
          />
        </Field>
        <Field id="last_name" label="Last name" error={errors.last_name}>
          <input
            id="last_name"
            name="last_name"
            value={values.last_name}
            onChange={handleChange}
            aria-invalid={!!errors.last_name}
            className={inputClass(!!errors.last_name)}
          />
        </Field>
      </Section>

      <Section title="Contact information">
        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            aria-invalid={!!errors.email}
            className={inputClass(!!errors.email)}
          />
        </Field>
        <Field id="phone" label="Phone" error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            className={inputClass(!!errors.phone)}
          />
        </Field>
        <Field id="address" label="Address" error={errors.address}>
          <input
            id="address"
            name="address"
            value={values.address}
            onChange={handleChange}
            className={inputClass(!!errors.address)}
          />
        </Field>
      </Section>

      <Section title="Basic information">
        <Field id="gender" label="Gender" error={errors.gender}>
          <select
            id="gender"
            name="gender"
            value={values.gender}
            onChange={handleChange}
            className={inputClass(!!errors.gender)}
          >
            <option value="">Not specified</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </Field>
        <Field id="birthday" label="Birthday" error={errors.birthday}>
          <input
            id="birthday"
            name="birthday"
            type="date"
            max={todayISO()}
            value={values.birthday}
            onChange={handleChange}
            aria-invalid={!!errors.birthday}
            className={inputClass(!!errors.birthday)}
          />
        </Field>
      </Section>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className={`${buttonBase} border-transparent bg-(--primary-color) font-semibold text-white hover:opacity-90`}
        >
          {isSaving ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={`${buttonBase} border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700`}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default UserEditForm;
