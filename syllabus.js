/**
 * Structured First-Year Mathematics Syllabus for SVKM's NMIMS (MPSTME / Indore)
 * B.Tech in Artificial Intelligence & Data Science, mapped to AI/ML applicability.
 */

export const SYLLABUS_MODULES = [
  {
    id: "sem1-diff",
    category: "sem1",
    semester: "Semester I • Calculus (4 Credits)",
    unit: "Unit 01",
    title: "Differential Calculus of One Variable",
    topics: [
      "Rolle's Theorem, Lagrange's & Cauchy's Mean Value Theorems with geometric intuition",
      "Convergence of infinite sequences & series tests",
      "Taylor's & Maclaurin's series expansions",
      "Indeterminate forms & L'Hospital's Rule"
    ],
    aiBridge:
      "Forms the bedrock of Backpropagation, Taylor-series loss approximations, Newton/Quasi-Newton optimization, and smooth activation functions (GELU, Swish, Sigmoid)."
  },
  {
    id: "sem1-partial",
    category: "sem1",
    semester: "Semester I • Calculus (4 Credits)",
    unit: "Unit 02",
    title: "Partial Differentiation & Multivariable Optimization",
    topics: [
      "Limits, continuity & partial derivatives of multivariable functions",
      "Euler's Theorem on homogeneous functions",
      "Taylor's Theorem in two variables; maxima, minima & saddle points",
      "Lagrange's Method of Undetermined Multipliers"
    ],
    aiBridge:
      "Powers Gradient Descent & Adam across millions of parameters, Hessian curvature diagnostics, and Lagrange duality in Support Vector Machines (SVMs)."
  },
  {
    id: "sem1-integral",
    category: "sem1",
    semester: "Semester I • Calculus (4 Credits)",
    unit: "Unit 03",
    title: "Integral Calculus, Multiple Integrals & Special Functions",
    topics: [
      "Definite & indefinite integrals; arc length, areas & volumes of revolution",
      "Double and triple integrals over general regions",
      "Improper integrals & convergence analysis",
      "Beta B(m, n) and Gamma Γ(n) functions"
    ],
    aiBridge:
      "Essential for continuous Probability Density Functions, Bayesian marginalization, AUC-ROC metrics, Beta/Dirichlet priors, and Continuous Normalizing Flows."
  },
  {
    id: "vec-diff",
    category: "vector",
    semester: "Core Engineering Module • Vector Calculus",
    unit: "Module A",
    title: "Gradient, Divergence & Curl Operators",
    topics: [
      "Scalar & vector point functions; directional derivatives",
      "Gradient ∇f and surface normals",
      "Divergence ∇·F (solenoidal fields) & Curl ∇×F (irrotational fields)",
      "Scalar potentials & harmonic functions"
    ],
    aiBridge:
      "Used in Score-Based Diffusion Models (learning ∇ₓ log p(x)), Physics-Informed Neural Networks (PINNs), and analyzing rotational cycles in GAN / multi-agent training."
  },
  {
    id: "vec-int",
    category: "vector",
    semester: "Core Engineering Module • Vector Calculus",
    unit: "Module B",
    title: "Line, Surface Integrals & Classical Theorems",
    topics: [
      "Line integrals, work done, and path independence",
      "Surface & flux integrals across oriented manifolds",
      "Green's Theorem in the plane",
      "Stokes's Theorem & Gauss's Divergence Theorem"
    ],
    aiBridge:
      "Underpins probability mass conservation (continuity equation) in Flow Matching, Neural ODEs, and fluid/electromagnetic simulation surrogates."
  },
  {
    id: "sem2-linalg",
    category: "sem2",
    semester: "Semester II • Linear Algebra & ODEs (4 Credits)",
    unit: "Unit 01 & 02",
    title: "Matrices, Vector Spaces & Eigen-Decomposition",
    topics: [
      "Systems of linear equations, rank, determinants & matrix inverses",
      "Vector spaces, linear independence, basis & orthogonal projections",
      "Eigenvalues, eigenvectors & Cayley-Hamilton Theorem",
      "Diagonalization & Quadratic Forms"
    ],
    aiBridge:
      "Drives Transformer Self-Attention (QKᵀ), Cosine Similarity in vector databases / RAG, Principal Component Analysis (PCA), and LoRA low-rank adaptation."
  },
  {
    id: "sem2-odes",
    category: "sem2",
    semester: "Semester II • Linear Algebra & ODEs (4 Credits)",
    unit: "Unit 03",
    title: "Ordinary Differential Equations & Dynamics",
    topics: [
      "First-order & higher-order linear differential equations",
      "Homogeneous & non-homogeneous solutions with constant coefficients",
      "Method of variation of parameters",
      "Engineering & physical modeling applications"
    ],
    aiBridge:
      "Directly generalizes to Neural Ordinary Differential Equations (Neural ODEs), continuous-depth ResNets, and reverse-time SDE/ODE samplers in Generative AI."
  }
];

export const PRESCRIBED_BOOKS = [
  {
    author: "B.S. Grewal",
    title: "Higher Engineering Mathematics",
    publisher: "Khanna Publishers • Core Reference"
  },
  {
    author: "G.B. Thomas & R.L. Finney",
    title: "Calculus",
    publisher: "Pearson Education • Conceptual & Geometric Foundations"
  },
  {
    author: "Erwin Kreyszig",
    title: "Advanced Engineering Mathematics",
    publisher: "Wiley India • Vector Calculus & Linear Algebra"
  },
  {
    author: "B.V. Ramana",
    title: "Higher Engineering Mathematics",
    publisher: "McGraw Hill Education • Prescribed Textbook"
  }
];
