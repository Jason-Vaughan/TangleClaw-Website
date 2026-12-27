"use client";

import { useEffect, useState } from "react";

export default function VersionBadge() {
  const [version, setVersion] = useState("v6.9.0");

  useEffect(() => {
    async function fetchVersion() {
      try {
        const res = await fetch(
          "https://api.github.com/repos/Jason-Vaughan/TangleClaw/releases/latest",
        );
        if (res.ok) {
          const data = await res.json();
          if (/^v?\d+\.\d+\.\d+$/.test(data.tag_name)) setVersion(data.tag_name);
        }
      } catch {
        // Keep the documented baseline available offline.
      }
    }
    fetchVersion();
  }, []);

  return (
    <a
      className="version"
      href={`https://github.com/Jason-Vaughan/TangleClaw/releases/tag/${version}`}
    >
      {version}
    </a>
  );
}
