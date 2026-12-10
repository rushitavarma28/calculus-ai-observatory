# Rushita's Calculus & AI Observatory

First web application by **Rushita Varma**, 1st-year B.Tech student in **Artificial Intelligence & Data Science** at **SVKM's NMIMS Indore (MPSTME)**.

## Overview

An interactive parallax-scroll web experience connecting First-Year Engineering Mathematics & Calculus to modern Artificial Intelligence:

- **Differentiation & Chain Rule** — Tangent lines, 2nd-order Taylor approximations, and Backpropagation
- **Integral Calculus** — Interactive Riemann sums, Gaussian/Beta PDFs, AUC-ROC, and Diffusion Flows
- **Gradients & Optimization** — Clickable non-convex loss contour landscape with live Gradient Descent + Momentum
- **Curl & Vector Calculus** — Interactive vector field advection with a spinning curl paddlewheel probe (`∇ × F`, `∇ · F`)
- **Vectors & Linear Algebra** — Query-Key dot product, cosine similarity, orthogonal projections, and Transformer Attention
- **NMIMS Indore Syllabus Explorer** — Semester I (*Calculus*), Vector Calculus, Semester II (*Linear Algebra & Differential Equations*), and official reference textbooks

- live demo- https://rushitavarma28.github.io/calculus-ai-observatory

## Running Locally

Because the application uses ES modules (`type="module"`), serve it over a local HTTP server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.
