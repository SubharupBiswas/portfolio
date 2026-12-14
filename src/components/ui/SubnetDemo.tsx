'use client';

import { useState } from 'react';

// An example address, with the first two octets fixed throughout the demo.
export function SubnetDemo() {
  const [prefix, setPrefix] = useState(24);
  const size = 2 ** (32 - prefix);
  const start = Math.floor((256 + 130) / size) * size;
  function format(address: number) {
    return `192.168.${Math.floor(address / 256)}.${address % 256}`;
  }

  return (
    <section className="card-base p-6 sm:p-8 mb-12" aria-labelledby="subnet-heading">
      <h2 id="subnet-heading" className="text-2xl font-bold">
        Try a subnet calculation
      </h2>
      <p className="text-(--text-sub) mt-2">
        Move the prefix to see how network size changes for the same IPv4 address.
      </p>
      <div className="grid lg:grid-cols-2 gap-6 mt-6 items-center">
        <div>
          <label htmlFor="prefix" className="font-mono text-xl">
            192.168.1.130<span className="accent">/{prefix}</span>
          </label>
          <input
            type="range"
            min="16"
            max="30"
            value={prefix}
            id="prefix"
            aria-label="Network prefix length"
            className="block w-full accent-(--accent-primary) h-11 cursor-pointer"
            onChange={(event) => setPrefix(event.currentTarget.valueAsNumber)}
          />
          <div className="flex gap-0.5" aria-hidden>
            {Array.from({ length: 32 }, (_, i) => (
              <span
                key={i}
                className={`h-5 flex-1 ${i && !(i % 8) ? 'ml-1' : ''} ${i < prefix ? 'bg-(--accent-primary)' : 'bg-(--text-sub)'}`}
              />
            ))}
          </div>
          <p className="flex justify-between text-sm mt-2">
            <span className="accent">{prefix} network bits</span>
            {32 - prefix} host bits
          </p>
        </div>
        <dl className="space-y-3 text-sm" aria-live="polite">
          {Object.entries({
            Network: format(start),
            'First host': format(start + 1),
            'Last host': format(start + size - 2),
            'Usable hosts': (size - 2).toLocaleString('en-US'),
          }).map(([key, value]) => (
            <div key={key} className="flex flex-wrap justify-between gap-2">
              <dt>{key}</dt>
              <dd className="font-mono accent">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
