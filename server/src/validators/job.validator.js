const { body } = require('express-validator');

exports.createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('description').trim().notEmpty().withMessage('Job description is required').isLength({ min: 50 }),
  body('experience').trim().notEmpty().withMessage('Experience requirement is required'),
  body('requiredSkills').isArray({ min: 1 }).withMessage('At least one required skill must be specified'),
];
