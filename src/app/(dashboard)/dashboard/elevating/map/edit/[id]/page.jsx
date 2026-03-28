"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { uploadFile } from "@/utils/uploadFile";
import Button from "@/components/ui/Button";
import { useRouter, useParams } from "next/navigation";

export default function Page() {
  const { id } = useParams();
  const router = useRouter();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existing, setExisting] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetch(`/api/map?id=${id}`)
      .then((res) => res.json())
      .then((data) => {
        setExisting(data);
        setPreview(data.image);

        reset({
          title: data.title,
          price: data.price,
          points: data.points.join("\n"),
        });
      });
  }, [id, reset]);

  const handleFile = (file) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    let imageUrl = existing.image;

    if (image) {
      const uploaded = await uploadFile(image);
      imageUrl = uploaded.url;
    }

    await fetch("/api/map", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        title: data.title,
        price: data.price,
        image: imageUrl,
        points: data.points.split("\n"),
      }),
    });

    router.push("/dashboard/elevating/map");
  };

  if (!existing) return <p>Loading...</p>;

  return (
    <section className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        <h2 className="text-3xl font-bold mb-6">Edit Map Section</h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border"
        >

          {/* IMAGE */}
          <div className="relative border rounded-2xl overflow-hidden h-[300px]">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files[0])}
              className="absolute inset-0 opacity-0"
            />

            <img src={preview} className="w-full h-full object-cover" />
          </div>

          {/* CONTENT */}
          <div className="bg-green-900 text-white p-6 rounded-2xl space-y-4">

            <input {...register("title")} className="input-dark" />
            <input {...register("price")} className="input-dark" />

            <textarea {...register("points")} className="input-dark h-32" />

            <Button type="submit" className="w-full bg-white text-black">
              Update Section
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}