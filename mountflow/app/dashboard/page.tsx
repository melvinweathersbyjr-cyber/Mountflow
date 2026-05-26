"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import emailjs from "@emailjs/browser";

type Customer = {
  id: string;
  name: string;
  tv_size: string;
  service_date: string;
  image_url?: string;
};

export default function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [name, setName] = useState("");
  const [tvSize, setTvSize] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [search, setSearch] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCustomers(data);
    }
  }

  async function addCustomer() {
    let imageUrl = "";

    if (file) {
      const fileName = `${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("mountflow-images")
        .upload(fileName, file);

      if (!uploadError) {
        const { data } = supabase.storage
          .from("mountflow-images")
          .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }
    }

    const { error } = await supabase.from("customers").insert([
      {
        name,
        tv_size: tvSize,
        service_date: serviceDate,
        image_url: imageUrl,
      },
    ]);

    if (error) {
      alert("Error adding customer");
      console.log(error);
      return;
    }

    // SEND EMAIL
    try {
      await emailjs.send(
        "service_qxmv2sr",
        "template_31i0kyb",
        {
          customer_name: name,
          tv_size: tvSize,
          service_date: serviceDate,
        },
        "Tjew2PuVPlsEcEW5R"
      );
    } catch (emailError) {
      console.log("Email failed:", emailError);
    }

    alert("Customer Added!");

    setName("");
    setTvSize("");
    setServiceDate("");
    setFile(null);

    fetchCustomers();
  }

  async function deleteCustomer(id: string) {
    await supabase.from("customers").delete().eq("id", id);

    fetchCustomers();
  }

  const filteredCustomers = customers.filter((customer) =>
    customer.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-black text-white p-10">
      <h1 className="text-6xl font-bold mb-10">
        MountFlow Dashboard
      </h1>

      <div className="max-w-md space-y-4 mb-10">
        <input
          type="text"
          placeholder="Search Customers"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-4 rounded-lg bg-zinc-900 border border-zinc-700"
        />

        <input
          type="text"
          placeholder="Customer Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-4 rounded-lg bg-zinc-900 border border-zinc-700"
        />

        <input
          type="text"
          placeholder='TV Size (Example: 65")'
          value={tvSize}
          onChange={(e) => setTvSize(e.target.value)}
          className="w-full p-4 rounded-lg bg-zinc-900 border border-zinc-700"
        />

        <input
          type="date"
          value={serviceDate}
          onChange={(e) => setServiceDate(e.target.value)}
          className="w-full p-4 rounded-lg bg-zinc-900 border border-zinc-700"
        />

        <input
          type="file"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              setFile(e.target.files[0]);
            }
          }}
          className="w-full p-4 rounded-lg bg-zinc-900 border border-zinc-700"
        />

        <button
          onClick={addCustomer}
          className="w-full bg-blue-500 hover:bg-blue-600 transition p-4 rounded-lg font-semibold"
        >
          Add Customer
        </button>

        <button
          className="w-full bg-green-500 hover:bg-green-600 transition p-4 rounded-lg font-semibold"
        >
          Suggest TV Placement
        </button>
      </div>

      <div className="space-y-4">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="bg-zinc-900 border border-zinc-700 p-6 rounded-xl"
          >
            <h2 className="text-3xl font-bold mb-4">
              {customer.name}
            </h2>

            {customer.image_url && (
              <img
                src={customer.image_url}
                alt="Customer Upload"
                className="w-full max-w-sm rounded-lg mb-4"
              />
            )}

            <div className="flex gap-4 mb-4">
              <div className="bg-zinc-800 px-4 py-2 rounded-lg">
                📺 {customer.tv_size}
              </div>

              <div className="bg-zinc-800 px-4 py-2 rounded-lg">
                📅 {customer.service_date}
              </div>

              <div className="bg-yellow-600 px-4 py-2 rounded-lg">
                📌 Pending
              </div>
            </div>

            <button
              onClick={() => deleteCustomer(customer.id)}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}