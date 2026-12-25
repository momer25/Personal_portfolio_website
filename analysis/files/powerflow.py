"""Newton-Raphson power flow in polar form.

Companion program to chapter 11 of the Power System Analysis course.
Needs numpy. Run it as it is to solve the four-bus system of the chapter,
or replace the tables below by your own system. All values are in per unit.
"""
import numpy as np

# from, to, r, x, total line charging b, tap ratio t (1 = line) on the "from" side
branches = [
    (1, 2, 0.01, 0.05, 0.10, 1.0),
    (1, 3, 0.02, 0.10, 0.08, 1.0),
    (2, 4, 0.02, 0.08, 0.08, 1.0),
    (3, 4, 0.01, 0.06, 0.06, 1.0),
]
# number, type, voltage, P generated, Q generated, P load, Q load, Q min, Q max
buses = [
    (1, "slack", 1.05, 0.0, 0.0, 0.0, 0.0, None, None),
    (2, "PV", 1.03, 1.5, 0.0, 0.4, 0.2, -1.0, 1.5),
    (3, "PQ", 1.00, 0.0, 0.0, 1.8, 0.7, None, None),
    (4, "PQ", 1.00, 0.0, 0.0, 1.2, 0.5, None, None),
]


def build_ybus(n, branches):
    Y = np.zeros((n, n), dtype=complex)
    for f, t, r, x, b, tap in branches:
        f, t, y = f - 1, t - 1, 1 / complex(r, x)
        Y[f, f] += (y + 0.5j * b) / tap**2
        Y[t, t] += y + 0.5j * b
        Y[f, t] -= y / tap
        Y[t, f] -= y / tap
    return Y


def solve(buses, branches, tol=1e-6, max_iter=20, show=True):
    n = len(buses)
    Y = build_ybus(n, branches)
    kind = [b[1] for b in buses]
    P = np.array([b[3] - b[5] for b in buses])
    Q = np.array([b[4] - b[6] for b in buses])
    V = np.array([b[2] for b in buses], dtype=float)
    d = np.zeros(n)

    for iteration in range(max_iter):
        pvpq = [i for i in range(n) if kind[i] != "slack"]
        pq = [i for i in range(n) if kind[i] == "PQ"]
        U = V * np.exp(1j * d)
        S = U * np.conj(Y @ U)
        mismatch = np.r_[(P - S.real)[pvpq], (Q - S.imag)[pq]]
        if show:
            print(f"iteration {iteration}: largest mismatch {abs(mismatch).max():.6f}")
        if abs(mismatch).max() < tol:
            break
        # partial derivatives of S with respect to angle and to magnitude
        I = np.diag(Y @ U)
        dS_dd = 1j * np.diag(U) @ np.conj(I - Y @ np.diag(U))
        dS_dV = np.diag(U) @ np.conj(Y @ np.diag(U / V)) + np.conj(I) @ np.diag(U / V)
        J = np.block([
            [dS_dd.real[np.ix_(pvpq, pvpq)], dS_dV.real[np.ix_(pvpq, pq)]],
            [dS_dd.imag[np.ix_(pq, pvpq)], dS_dV.imag[np.ix_(pq, pq)]],
        ])
        step = np.linalg.solve(J, mismatch)
        d[pvpq] += step[: len(pvpq)]
        V[pq] += step[len(pvpq):]
        # generators that reach a reactive limit become PQ buses
        U = V * np.exp(1j * d)
        Qgen = (U * np.conj(Y @ U)).imag + np.array([b[6] for b in buses])
        for i in range(n):
            if kind[i] == "PV" and iteration > 1:
                low, high = buses[i][7], buses[i][8]
                if Qgen[i] > high or Qgen[i] < low:
                    limit = high if Qgen[i] > high else low
                    kind[i], Q[i] = "PQ", limit - buses[i][6]
                    if show:
                        print(f"  bus {i + 1} is held at its reactive limit {limit}")
    else:
        raise RuntimeError("no solution within the iteration limit")
    return V, d, S, Y


if __name__ == "__main__":
    V, d, S, Y = solve(buses, branches)
    print("\nbus   voltage   angle      P net     Q net")
    for i in range(len(V)):
        print(f"{i + 1:3d}  {V[i]:8.4f}  {np.degrees(d[i]):7.2f}  {S[i].real:9.4f} {S[i].imag:9.4f}")
    U = V * np.exp(1j * d)
    print("\nline      from end            to end          loss")
    for f, t, r, x, b, tap in branches:
        y, a, c = 1 / complex(r, x), U[f - 1], U[t - 1]
        Sf = a * np.conj((y + 0.5j * b) * a / tap**2 - y * c / tap)
        St = c * np.conj((y + 0.5j * b) * c - y * a / tap)
        print(f"{f}-{t}  {Sf.real:8.4f} {Sf.imag:8.4f}  {St.real:8.4f} {St.imag:8.4f}  {(Sf + St).real:8.4f}")
    print(f"\ntotal loss {S.sum().real:.4f}")
