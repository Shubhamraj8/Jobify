"use client";

import { useParams } from "next/navigation";
import { Avatar, Facts, Loading, Notice } from "@/components/ui";
import { USER, useFetch } from "@/lib/api";
import { User } from "@/lib/types";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: person, error } = useFetch<User>(`${USER}/${id}`);

  if (error) return <Notice>{error}</Notice>;
  if (!person) return <Loading />;

  return (
    <div className="max-w-3xl space-y-10">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <Avatar src={person.profile_pic} name={person.name} className="size-24 rounded-full text-3xl" />
        <div className="min-w-0">
          <h1>{person.name}</h1>
          {person.bio && <p className="mt-3 max-w-prose text-lg break-words">{person.bio}</p>}
          {person.resume && <a href={person.resume} target="_blank" rel="noopener noreferrer" className="btn mt-4">View resume</a>}
        </div>
      </section>
      <section>
        <Facts facts={[
          ["Email", <a key="email" href={`mailto:${person.email}`} className="link break-all">{person.email}</a>],
          ["Phone", <a key="phone" href={`tel:${person.phone_number}`} className="link">{person.phone_number}</a>],
          ...(person.skills.length ? [["Skills", person.skills.join(", ")] as [string, string]] : []),
        ]} />
      </section>
    </div>
  );
}
