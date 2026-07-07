import { createClient } from "../actions";
import { ClientForm } from "../client-form";

export default function NovaIgrejaPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-acl-navy">Nova igreja</h1>
      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <ClientForm action={createClient} />
      </div>
    </div>
  );
}
