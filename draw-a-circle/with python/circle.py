import tkinter as tk
import math

class PerfectCircleGame:
    def __init__(self, root):
        self.root = root
        self.root.title("Perfect Circle Challenge")
        self.root.configure(bg="#121212")
        self.root.geometry("600x700")

        self.points = []

        # Score Display
        self.score_label = tk.Label(root, text="0.0%", font=("Arial", 36, "bold"), bg="#121212", fg="#ffffff")
        self.score_label.pack(pady=20)

        # Drawing Canvas
        self.canvas = tk.Canvas(root, width=500, height=500, bg="#1e1e1e", highlightthickness=2, highlightbackground="#333333", cursor="crosshair")
        self.canvas.pack()

        # Input Bindings
        self.canvas.bind("<Button-1>", self.start_drawing)
        self.canvas.bind("<B1-Motion>", self.draw)
        self.canvas.bind("<ButtonRelease-1>", self.stop_drawing)

        # Reset Button
        self.reset_btn = tk.Button(root, text="Clear", font=("Arial", 14), bg="#333333", fg="#ffffff", command=self.reset_canvas, relief=tk.FLAT)
        self.reset_btn.pack(pady=20)

    def start_drawing(self, event):
        self.canvas.delete("all")
        self.points = [(event.x, event.y)]
        self.score_label.config(text="Drawing...", fg="#ffffff")

    def draw(self, event):
        if not self.points:
            return
        last_x, last_y = self.points[-1]
        
        # Draw line segment
        self.canvas.create_line(last_x, last_y, event.x, event.y, width=4, fill="#00ff88", capstyle=tk.ROUND, smooth=True)
        self.points.append((event.x, event.y))

    def stop_drawing(self, event):
        self.evaluate_shape()

    def reset_canvas(self):
        self.canvas.delete("all")
        self.points = []
        self.score_label.config(text="0.0%", fg="#ffffff")

    def evaluate_shape(self):
        if len(self.points) < 20:
            self.score_label.config(text="Invalid", fg="#ff3333")
            return

        # 1. Calculate Centroid
        sum_x = sum(p[0] for p in self.points)
        sum_y = sum(p[1] for p in self.points)
        cx = sum_x / len(self.points)
        cy = sum_y / len(self.points)

        # 2. Calculate Radii & Mean Radius
        radii = [math.hypot(p[0] - cx, p[1] - cy) for p in self.points]
        mean_radius = sum(radii) / len(self.points)

        if mean_radius < 30:
            self.score_label.config(text="Too Small", fg="#ff3333")
            return

        # 3. Calculate Standard Deviation
        variance_sum = sum((r - mean_radius) ** 2 for r in radii)
        std_dev = math.sqrt(variance_sum / len(self.points))

        # 4. Calculate Score
        circularity_ratio = std_dev / mean_radius
        score = (1 - circularity_ratio) * 100

        # 5. Evaluate Closure (Gap Penalty)
        start_point = self.points[0]
        end_point = self.points[-1]
        gap_distance = math.hypot(start_point[0] - end_point[0], start_point[1] - end_point[1])

        if gap_distance > (mean_radius * 0.4):
            score -= 30 

        # Constrain between 0 and 100
        score = max(0.0, min(100.0, score))

        # Assign Color based on performance
        color = "#ff3333"
        if score > 90:
            color = "#00ff88"
        elif score > 70:
            color = "#ffaa00"

        self.score_label.config(text=f"{score:.1f}%", fg=color)


if __name__ == "__main__":
    root = tk.Tk()
    app = PerfectCircleGame(root)
    root.mainloop()