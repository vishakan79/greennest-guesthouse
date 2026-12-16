import { useState } from 'react';
import { ExternalLink, MapPin, Navigation, Pencil, Phone } from '../../components/icons';
import Button from '../../components/Button';
import { Loaded } from '../../components/Feedback';
import { PageHeader, Panel } from '../../components/Page';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import EditLocation from './EditLocation';

export default function LocationPage() {
  const admin = useAuth().user.role === 'ADMIN';
  const house = useApi('/guest-house');
  const [editing, setEditing] = useState(false);
  return (
    <>
      <PageHeader title="Location" subtitle="Address, map and directions"
        action={admin && <Button variant="secondary" disabled={!house.data} onClick={() => setEditing(true)}><Pencil className="size-4" /> Edit details</Button>} />
      <Loaded query={house}>
        {(h) => {
          const d = 0.006;
          const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${h.longitude - d},${h.latitude - d},${h.longitude + d},${h.latitude + d}&layer=mapnik&marker=${h.latitude},${h.longitude}`;
          const point = `${h.latitude},${h.longitude}`;
          return (
            <div className="grid gap-6 lg:grid-cols-5">
              <Panel className="lg:col-span-2">
                <img src="/images/house.jpg" alt="Inside the guest house" className="h-48 w-full rounded-lg object-cover" />
                <h2 className="mt-5 text-2xl font-semibold">{h.name}</h2>
                <p className="mt-2 flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-accent" /> {h.address}</p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-muted">Landmark</dt><dd className="font-semibold">{h.landmark}</dd>
                  <dt className="text-muted">Coordinates</dt><dd className="font-semibold">{h.latitude}, {h.longitude}</dd>
                  <dt className="text-muted">Caretaker</dt><dd className="font-semibold">{h.caretakerName}</dd>
                </dl>
                <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium">
                  <a className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-on-accent hover:opacity-90" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${point}`}><Navigation className="size-4" /> Get directions</a>
                  <a className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 hover:border-fg/40" href={`tel:${h.caretakerPhone}`}><Phone className="size-4" /> {h.caretakerPhone}</a>
                  <a className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 hover:border-fg/40" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${point}`}><ExternalLink className="size-4" /> Open in Google Maps</a>
                </div>
              </Panel>
              <div className="panel overflow-hidden lg:col-span-3">
                <iframe title={`Map showing ${h.name}`} src={embed} className="h-96 w-full lg:h-full" />
              </div>
              {editing && <EditLocation house={h} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); house.reload(); }} />}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}
