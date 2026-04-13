"use client";
import Image from "next/image";

import { motion } from "framer-motion";

export default function HomePage() {
  const cardVariants = {
    offscreen: { y: 100, opacity: 0 },
    onscreen: { y: 0, opacity: 1, transition: { type: "spring", bounce: 0.2, duration: 0.8 } },
  };

  return (
    <div className="relative z-10">
      {/* HERO SECTION */}
      <section className="text-center pt-28 pb-20 px-6">
        
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="text-6xl font-bold text-gray-800 leading-tight max-w-4xl mx-auto"
        >
          Manage Campus Tasks <span className="text-emerald-500">Smarter.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-gray-600 mt-6 max-w-2xl mx-auto text-lg"
        >
          A platform where professors assign academic tasks and students collaborate, complete projects, and earn credits while building real-world experience.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-6 flex flex-col md:flex-row items-center justify-center gap-10"
        >
          {/* GET STARTED BUTTON */}
          <a
            href="/register"
            className="bg-gradient-to-r from-emerald-400 to-blue-500 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:scale-105 transition"
          >
            Get Started – It's Free →
          </a>

          {/* ILLUSTRATION */}
          
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex justify-center gap-10 mt-8 text-gray-500 text-sm flex-wrap"
        >
          <span>✔ Secure platform</span>
          <span>✔ Real-time tracking</span>
          <span>✔ Campus collaboration</span>
        </motion.div>
      </section>

      {/* FEATURE SECTION */}
      <section className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 px-10 pb-24">
        {[
          { icon: "📚", title: "Task Collaboration", desc: "Professors create academic tasks and students collaborate to complete them efficiently." },
          { icon: "⭐", title: "Credit System", desc: "Students earn academic credits and reputation by completing assigned tasks." },
          { icon: "📊", title: "Progress Dashboard", desc: "Track tasks, submissions, credits, and performance in one centralized dashboard." },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial="offscreen"
            whileInView="onscreen"
            viewport={{ once: true, amount: 0.2 }}
            variants={cardVariants}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition cursor-pointer"
          >
            <div className="text-3xl mb-4">{feature.icon}</div>
            <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
            <p className="text-gray-500">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* CTA SECTION */}
      <section className="text-center bg-white py-20">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl font-bold text-gray-800 mb-6"
        >
          Transform How Your Campus Works
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-600 max-w-xl mx-auto mb-8"
        >
          Join a smarter way for students and professors to collaborate, manage projects, and build academic impact.
        </motion.p>
        <motion.a
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.6 }}
          href="/register"
          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-10 py-4 rounded-full text-lg font-semibold shadow-lg hover:scale-105 hover:shadow-2xl transition-transform duration-300 inline-block"
        >
          Join CampusFlow →
        </motion.a>
      </section>
    </div>
  );
}