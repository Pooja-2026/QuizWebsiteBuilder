from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')

db = SQLAlchemy(app)

# Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.Text, nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, server_default=db.func.now())

class TestResult(db.Model):
    __tablename__ = 'test_results'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    category_id = db.Column(db.String(100), nullable=False)
    category_name = db.Column(db.String(255), nullable=False)
    total_questions = db.Column(db.Integer, nullable=False)
    questions_attempted = db.Column(db.Integer, nullable=False)
    correct_answers = db.Column(db.Integer, nullable=False)
    wrong_answers = db.Column(db.Integer, nullable=False)
    score = db.Column(db.Numeric(5, 2), nullable=False)
    time_elapsed = db.Column(db.Integer, nullable=False)
    completed_at = db.Column(db.DateTime, server_default=db.func.now())
    review_data = db.Column(db.JSON, nullable=True)

class QuizCategory(db.Model):
    __tablename__ = 'quiz_categories'
    id = db.Column(db.String(100), primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))
    questions = db.relationship('Question', backref='category', cascade='all, delete-orphan', lazy=True)

class Question(db.Model):
    __tablename__ = 'questions'
    id = db.Column(db.String(100), primary_key=True)
    category_id = db.Column(db.String(100), db.ForeignKey('quiz_categories.id', ondelete='CASCADE'), nullable=False)
    question_text = db.Column(db.Text, nullable=False)
    options = db.Column(db.JSON, nullable=False) # List of strings
    correct_answer = db.Column(db.Integer, nullable=False) # Index
    explanation = db.Column(db.Text)
    topic = db.Column(db.String(255))

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not all([name, email, password]):
        return jsonify({"success": False, "error": "Missing required fields"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"success": False, "error": "Email already registered"}), 400

    try:
        new_user = User(
            full_name=name,
            email=email,
            password_hash=generate_password_hash(password),
            is_admin=False # Default to false, can be updated via migration
        )
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({
            "success": True, 
            "message": "User registered successfully",
            "user": {
                "id": new_user.id,
                "name": new_user.full_name,
                "email": new_user.email
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

# Auth and Admin Endpoints
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not all([email, password]):
        return jsonify({"success": False, "error": "Missing email or password"}), 400

    user = User.query.filter_by(email=email).first()
    if user and check_password_hash(user.password_hash, password):
        return jsonify({
            "success": True, 
            "message": "Login successful",
            "user": {
                "id": user.id, 
                "name": user.full_name, 
                "email": user.email,
                "isAdmin": user.is_admin
            }
        }), 200
    
    return jsonify({"success": False, "error": "Invalid email or password"}), 401

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.json
    email = data.get('email')
    user = User.query.filter_by(email=email).first()
    
    if not user:
        return jsonify({"success": True, "message": "If that email exists, a reset link has been sent"}), 200
    
    reset_token = f"reset_{user.id}_secret" 
    print(f"PASSWORD RESET REQUESTED FOR {email}. TOKEN: {reset_token}")
    
    return jsonify({
        "success": True, 
        "message": "Password reset link generated. (Check server logs in this demo)",
        "resetToken": reset_token
    }), 200

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.json
    token = data.get('token')
    new_password = data.get('newPassword')
    
    if not token or not new_password:
        return jsonify({"success": False, "error": "Missing token or password"}), 400
        
    try:
        user_id = int(token.split('_')[1])
        user = User.query.get(user_id)
        if not user:
            return jsonify({"success": False, "error": "Invalid token"}), 400
            
        user.password_hash = generate_password_hash(new_password)
        db.session.commit()
        return jsonify({"success": True, "message": "Password reset successful"}), 200
    except:
        return jsonify({"success": False, "error": "Invalid token format"}), 400

@app.route('/api/quizzes', methods=['GET'])
def get_quizzes():
    categories = QuizCategory.query.all()
    output = []
    for c in categories:
        output.append({
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "icon": c.icon,
            "questionCount": len(c.questions),
            "questions": [] # Summary endpoint doesn't include full questions
        })
    return jsonify(output), 200

@app.route('/api/quizzes/<id>', methods=['GET'])
def get_quiz_details(id):
    category = QuizCategory.query.get(id)
    if not category:
        return jsonify({"success": False, "error": "Category not found"}), 404
        
    questions = []
    for q in category.questions:
        questions.append({
            "id": q.id,
            "question": q.question_text,
            "options": q.options,
            "correctAnswer": q.correct_answer,
            "explanation": q.explanation,
            "topic": q.topic
        })
        
    return jsonify({
        "id": category.id,
        "name": category.name,
        "description": category.description,
        "icon": category.icon,
        "questions": questions
    }), 200

@app.route('/api/admin/quizzes', methods=['POST'])
def add_quiz_category():
    data = request.json
    try:
        new_cat = QuizCategory(
            id=data.get('id'),
            name=data.get('name'),
            description=data.get('description'),
            icon=data.get('icon')
        )
        db.session.add(new_cat)
        db.session.commit()
        return jsonify({"success": True, "message": "Quiz category added"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/admin/quizzes/<id>', methods=['DELETE'])
def delete_quiz_category(id):
    category = QuizCategory.query.get(id)
    if not category:
        return jsonify({"success": False, "error": "Category not found"}), 404
    try:
        # Delete associated test results first to avoid foreign key issues 
        # (Though category_id is a string, not a formal FK, it's good to clean up)
        TestResult.query.filter_by(category_id=id).delete()
        
        db.session.delete(category)
        db.session.commit()
        return jsonify({"success": True, "message": "Category and associated results deleted"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/admin/quizzes/<id>', methods=['PUT'])
def update_quiz_category(id):
    category = QuizCategory.query.get(id)
    if not category:
        return jsonify({"success": False, "error": "Category not found"}), 404
    
    data = request.json
    try:
        category.name = data.get('name', category.name)
        category.description = data.get('description', category.description)
        category.icon = data.get('icon', category.icon)
        db.session.commit()
        return jsonify({"success": True, "message": "Category updated"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/admin/questions', methods=['POST'])
def add_question():
    data = request.json
    try:
        new_q = Question(
            id=data.get('id'),
            category_id=data.get('categoryId'),
            question_text=data.get('question'),
            options=data.get('options'),
            correct_answer=data.get('correctAnswer'),
            explanation=data.get('explanation'),
            topic=data.get('topic')
        )
        db.session.add(new_q)
        db.session.commit()
        return jsonify({"success": True, "message": "Question added"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/admin/questions/<id>', methods=['PUT'])
def update_question(id):
    question = Question.query.get(id)
    if not question:
        return jsonify({"success": False, "error": "Question not found"}), 404
        
    data = request.json
    try:
        question.question_text = data.get('question', question.question_text)
        question.options = data.get('options', question.options)
        question.correct_answer = data.get('correctAnswer', question.correct_answer)
        question.explanation = data.get('explanation', question.explanation)
        question.topic = data.get('topic', question.topic)
        db.session.commit()
        return jsonify({"success": True, "message": "Question updated"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    total_users = User.query.count()
    total_results = TestResult.query.count()
    recent_results = TestResult.query.order_by(TestResult.completed_at.desc()).limit(20).all()
    
    results_output = []
    for r in recent_results:
        u = User.query.get(r.user_id)
        results_output.append({
            "id": r.id,
            "userName": u.full_name if u else "Unknown User",
            "categoryName": r.category_name,
            "score": float(r.score),
            "date": r.completed_at.isoformat()
        })
        
    return jsonify({
        "totalUsers": total_users,
        "totalResults": total_results,
        "recentActivity": results_output
    }), 200

# Quiz Results Endpoints
@app.route('/api/results', methods=['POST'])
def save_result():
    data = request.json
    print(f"Received result data: {data}")
    try:
        new_result = TestResult(
            user_id=data.get('userId'),
            category_id=data.get('categoryId'),
            category_name=data.get('categoryName'),
            total_questions=data.get('totalQuestions'),
            questions_attempted=data.get('questionsAttempted'),
            correct_answers=data.get('correctAnswers'),
            wrong_answers=data.get('wrong_answers'),
            score=data.get('score'),
            time_elapsed=data.get('timeElapsed'),
            review_data=data.get('reviewData')
        )
        db.session.add(new_result)
        db.session.commit()
        print(f"Result saved successfully with ID: {new_result.id}")
        return jsonify({"success": True, "result_id": new_result.id}), 201
    except Exception as e:
        print(f"Error saving result: {str(e)}")
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/results/<int:user_id>', methods=['GET'])
def get_user_results(user_id):
    results = TestResult.query.filter_by(user_id=user_id).order_by(TestResult.completed_at.desc()).all()
    output = []
    for r in results:
        output.append({
            "id": r.id,
            "categoryId": r.category_id,
            "categoryName": r.category_name,
            "totalQuestions": r.total_questions,
            "questionsAttempted": r.questions_attempted,
            "correctAnswers": r.correct_answers,
            "wrongAnswers": r.wrong_answers,
            "score": float(r.score),
            "timeElapsed": r.time_elapsed,
            "date": r.completed_at.isoformat()
        })
    return jsonify(output), 200

@app.route('/api/results/detail/<int:result_id>', methods=['GET'])
def get_result_detail(result_id):
    result = TestResult.query.get(result_id)
    if not result:
        return jsonify({"success": False, "error": "Result not found"}), 404
    
    return jsonify({
        "id": str(result.id),
        "userId": str(result.user_id),
        "categoryId": result.category_id,
        "categoryName": result.category_name,
        "totalQuestions": result.total_questions,
        "questionsAttempted": result.questions_attempted,
        "correctAnswers": result.correct_answers,
        "score": float(result.score),
        "timeElapsed": result.time_elapsed,
        "date": result.completed_at.isoformat(),
        "reviewData": result.review_data
    }), 200

@app.route('/api/results/<int:result_id>', methods=['DELETE'])
def delete_result(result_id):
    result = TestResult.query.get(result_id)
    if not result:
        return jsonify({"success": False, "error": "Result not found"}), 404
    
    try:
        db.session.delete(result)
        db.session.commit()
        return jsonify({"success": True, "message": "Result deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/user/recommendations/<int:user_id>', methods=['GET'])
def get_recommendations(user_id):
    # Get user's past results to identify weak areas
    results = TestResult.query.filter_by(user_id=user_id).all()
    
    weak_topics = {}
    if results:
        for r in results:
            if r.review_data:
                for q in r.review_data:
                    # Logic: if userAnswer is not correctAnswer, it's a weak topic
                    if q.get('userAnswer') != q.get('correctAnswer'):
                        topic = q.get('topic', 'General')
                        weak_topics[topic] = weak_topics.get(topic, 0) + 1
    
    # Sort weak topics
    sorted_weak = sorted(weak_topics.items(), key=lambda x: x[1], reverse=True)
    top_weak = [t[0] for t in sorted_weak[:3]]
    
    # Find quizzes that match weak topics
    all_categories = QuizCategory.query.all()
    recommendations = []
    
    for cat in all_categories:
        reason = None
        # Check if category matches weak topics
        cat_topics = set()
        for q in cat.questions:
            if q.topic:
                cat_topics.add(q.topic)
        
        matches_weak = any(wt in cat_topics for wt in top_weak)
            
        if matches_weak:
            reason = f"Targeting your weak areas: {', '.join([wt for wt in top_weak if wt in cat_topics])}"
            
        if reason:
            recommendations.append({
                "id": cat.id,
                "name": cat.name,
                "description": cat.description,
                "icon": cat.icon,
                "reason": reason
            })

    # If no specific recommendations, just return some popular ones
    if not recommendations:
        for cat in all_categories[:3]:
            recommendations.append({
                "id": cat.id,
                "name": cat.name,
                "description": cat.description,
                "icon": cat.icon,
                "reason": "Explore something new!"
            })

    return jsonify(recommendations), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
