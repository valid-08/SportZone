"use client";
import SwaggerUI from "swagger-ui-react";
import "swagger-ui-react/swagger-ui.css";

export default function ApiDocs() {
  return (
    <div style={{ padding: "100px 5% 5rem 5%", background: "white", minHeight: "100vh" }}>
      <SwaggerUI url="/api/docs" />
    </div>
  );
}
