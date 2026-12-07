import javax.swing.*;
import java.awt.*;
import java.awt.event.*;
import java.util.ArrayList;
import java.util.List;

public class PerfectCircleGame extends JFrame {
    private DrawingPanel drawingPanel;
    private JLabel scoreLabel;
    private JButton clearButton;

    public PerfectCircleGame() {
        setTitle("Perfect Circle Challenge");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(600, 700);
        getContentPane().setBackground(new Color(18, 18, 18));
        setLayout(new BorderLayout());

        // Score Display
        scoreLabel = new JLabel("0.0%", SwingConstants.CENTER);
        scoreLabel.setFont(new Font("Arial", Font.BOLD, 48));
        scoreLabel.setForeground(Color.WHITE);
        scoreLabel.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));
        add(scoreLabel, BorderLayout.NORTH);

        // Drawing Area
        drawingPanel = new DrawingPanel();
        drawingPanel.setBackground(new Color(30, 30, 30));
        drawingPanel.setBorder(BorderFactory.createLineBorder(new Color(51, 51, 51), 2));
        add(drawingPanel, BorderLayout.CENTER);

        // Reset Button
        clearButton = new JButton("Clear");
        clearButton.setFont(new Font("Arial", Font.PLAIN, 18));
        clearButton.setBackground(new Color(51, 51, 51));
        clearButton.setForeground(Color.WHITE);
        clearButton.setFocusPainted(false);
        clearButton.addActionListener(e -> resetCanvas());
        
        JPanel buttonPanel = new JPanel();
        buttonPanel.setBackground(new Color(18, 18, 18));
        buttonPanel.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));
        buttonPanel.add(clearButton);
        add(buttonPanel, BorderLayout.SOUTH);
    }

    private void resetCanvas() {
        drawingPanel.clear();
        scoreLabel.setText("0.0%");
        scoreLabel.setForeground(Color.WHITE);
    }

    private void evaluateShape(List<Point> points) {
        if (points.size() < 20) {
            scoreLabel.setText("Invalid");
            scoreLabel.setForeground(new Color(255, 51, 51));
            return;
        }

        // 1. Calculate Centroid
        double sumX = 0, sumY = 0;
        for (Point p : points) {
            sumX += p.x;
            sumY += p.y;
        }
        double cx = sumX / points.size();
        double cy = sumY / points.size();

        // 2. Calculate Radii & Mean Radius
        List<Double> radii = new ArrayList<>();
        double sumR = 0;
        for (Point p : points) {
            double r = Math.hypot(p.x - cx, p.y - cy);
            radii.add(r);
            sumR += r;
        }
        double meanRadius = sumR / points.size();

        if (meanRadius < 30) {
            scoreLabel.setText("Too Small");
            scoreLabel.setForeground(new Color(255, 51, 51));
            return;
        }

        // 3. Calculate Standard Deviation
        double varianceSum = 0;
        for (double r : radii) {
            varianceSum += Math.pow(r - meanRadius, 2);
        }
        double stdDev = Math.sqrt(varianceSum / points.size());

        // 4. Calculate Score
        double circularityRatio = stdDev / meanRadius;
        double score = (1 - circularityRatio) * 100;

        // 5. Evaluate Closure (Gap Penalty)
        Point startPoint = points.get(0);
        Point endPoint = points.get(points.size() - 1);
        double gapDistance = Math.hypot(startPoint.x - endPoint.x, startPoint.y - endPoint.y);

        if (gapDistance > (meanRadius * 0.4)) {
            score -= 30;
        }

        // Constrain between 0 and 100
        score = Math.max(0.0, Math.min(100.0, score));

        scoreLabel.setText(String.format("%.1f%%", score));

        // Assign Color based on performance
        if (score > 90) {
            scoreLabel.setForeground(new Color(0, 255, 136));
        } else if (score > 70) {
            scoreLabel.setForeground(new Color(255, 170, 0));
        } else {
            scoreLabel.setForeground(new Color(255, 51, 51));
        }
    }

    // Inner class for handling the drawing logic
    private class DrawingPanel extends JPanel {
        private List<Point> points = new ArrayList<>();

        public DrawingPanel() {
            setCursor(new Cursor(Cursor.CROSSHAIR_CURSOR));
            MouseAdapter ma = new MouseAdapter() {
                @Override
                public void mousePressed(MouseEvent e) {
                    points.clear();
                    points.add(e.getPoint());
                    scoreLabel.setText("Drawing...");
                    scoreLabel.setForeground(Color.WHITE);
                    repaint();
                }

                @Override
                public void mouseDragged(MouseEvent e) {
                    points.add(e.getPoint());
                    repaint();
                }

                @Override
                public void mouseReleased(MouseEvent e) {
                    evaluateShape(points);
                }
            };
            addMouseListener(ma);
            addMouseMotionListener(ma);
        }

        public void clear() {
            points.clear();
            repaint();
        }

        @Override
        protected void paintComponent(Graphics g) {
            super.paintComponent(g);
            if (points.size() < 2) return;

            Graphics2D g2d = (Graphics2D) g;
            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g2d.setColor(new Color(0, 255, 136));
            g2d.setStroke(new BasicStroke(4, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

            // Draw lines connecting the points
            for (int i = 0; i < points.size() - 1; i++) {
                Point p1 = points.get(i);
                Point p2 = points.get(i + 1);
                g2d.drawLine(p1.x, p1.y, p2.x, p2.y);
            }
        }
    }

    public static void main(String[] args) {
        // Ensure GUI creation is done on the Event Dispatch Thread
        SwingUtilities.invokeLater(() -> {
            PerfectCircleGame game = new PerfectCircleGame();
            game.setLocationRelativeTo(null); // Center window
            game.setVisible(true);
        });
    }
}