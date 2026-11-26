import { useState, type ReactNode } from "react";
import { BadgeCheck, Pencil } from "lucide-react";
import type { UpdateUserPayload, User, UserProfileProps } from "../types/app";
import UserEditForm from "../components/UserEditForm";

const fakeUser: User = {
  _id: "u1",
  first_name: "Edward",
  last_name: "Vincent",
  email: "richardjameswop@gmail.com",
  phone: "+1 123 456 7890",
  address: "57th Cross, Richmond Circle, Church Road, London",
  gender: "male",
  birthday: "1998-07-20",
  avatar:
    "https://ui-avatars.com/api/?name=oussama+oussama&background=random&color=fff&size=128",
  isVerified: true,
};

const formatBirthday = (date: string): string =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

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

const buttonBase =
  "cursor-pointer rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50";

interface AvatarProps {
  src: string;
  children?: ReactNode;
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

interface InfoRowProps {
  label: string;
  value?: string | null;
  extra?: ReactNode;
}

const InfoRow = ({ label, value, extra }: InfoRowProps) => (
  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
    <p className="text-sm text-slate-500 sm:w-32 sm:shrink-0 dark:text-slate-400">
      {label}
    </p>
    <div className="min-w-0 flex-1 wrap-break-word">
      {value ? (
        <span>{value}</span>
      ) : (
        <span className="text-slate-400 dark:text-slate-500">Not added</span>
      )}
      {extra}
    </div>
  </div>
);

const UserProfile = ({
  user = fakeUser,
  isLoading = false,
  error = null,
  onSave,
}: UserProfileProps) => {
  const [isEditing, setIsEditing] = useState(false);

  if (isLoading) {
    return (
      <p className="py-24 text-center text-slate-600 dark:text-slate-300">
        Loading your profile...
      </p>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="mx-auto my-12 max-w-xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        {error}
      </p>
    );
  }

  if (!user) {
    return (
      <p className="py-24 text-center text-slate-600 dark:text-slate-300">
        Profile not found.
      </p>
    );
  }

  // Close the form only when the save worked. If onSave throws, the form shows the error.
  const handleSave = async (payload: UpdateUserPayload) => {
    await onSave?.(payload);
    setIsEditing(false);
  };

  const fullName = `${user.first_name} ${user.last_name}`;

  return (
    <section className="mx-2 my-8 text-slate-900 md:mx-8 md:my-12 lg:mx-15 dark:text-white">
      <div className="mx-1 max-lg:mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-slate-700 dark:bg-slate-800/50">
        {isEditing ? (
          <UserEditForm
            user={user}
            onSave={handleSave}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-5">
              <Avatar src={user.avatar} />
              <div className="min-w-44 flex-1">
                <h2 className="text-2xl font-bold">{fullName}</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Patient
                </p>
              </div>
            </div>

            <Section title="Contact information">
              <InfoRow
                label="Email"
                value={user.email}
                extra={
                  user.isVerified && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-slate-300 px-2 py-0.5 align-middle text-xs text-slate-600 dark:border-slate-600 dark:text-slate-300">
                      <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )
                }
              />
              <InfoRow label="Phone" value={user.phone} />
              <InfoRow label="Address" value={user.address} />
            </Section>

            <Section title="Basic information">
              <InfoRow
                label="Gender"
                value={
                  user.gender
                    ? user.gender[0].toUpperCase() + user.gender.slice(1)
                    : null
                }
              />
              <InfoRow
                label="Birthday"
                value={user.birthday ? formatBirthday(user.birthday) : null}
              />
            </Section>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className={`${buttonBase} inline-flex items-center gap-2 border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700`}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
                Edit
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

const UserProfilePage = () => {
  const [user, setUser] = useState<User>(fakeUser);

  const handleSave = (payload: UpdateUserPayload) =>
    setUser((prev) => ({
      ...prev,
      first_name: payload.first_name ?? prev.first_name,
      last_name: payload.last_name ?? prev.last_name,
      email: payload.email ?? prev.email,
      phone: payload.phone ?? prev.phone,
      address: payload.address ?? prev.address,
      gender: payload.gender === undefined ? prev.gender : payload.gender,
      birthday: payload.birthday ?? prev.birthday,
      // Fake only: show the chosen photo. With the API you use the URL it returns.
      avatar: payload.avatar
        ? URL.createObjectURL(payload.avatar)
        : prev.avatar,
    }));

  return <UserProfile isLoading={false} user={user} onSave={handleSave} />;
};

export default UserProfilePage;
