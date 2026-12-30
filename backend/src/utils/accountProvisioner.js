import User from '../models/User.js';
import Role from '../models/Role.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';

export const getCleanFirstWord = (name, fallback = 'user') => {
  if (!name) return fallback;
  const word = String(name).trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, '');
  return word.length >= 2 ? word : fallback;
};

export const generateNameCredentials = (rawName, fallbackPrefix = 'user') => {
  const cleanWord = getCleanFirstWord(rawName, fallbackPrefix);
  const baseUsername = cleanWord.toLowerCase();
  const capWord = cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
  const password = `${capWord}@12345`;
  return { baseUsername, password };
};

/**
 * Automatically provisions and synchronizes login accounts (User records)
 * for an enrolled student and their parent / father profile.
 *
 * Rules:
 * Student username = student.studentId lowercase (e.g. 'stu-2026-0027')
 * Student password = FirstName@12345 (e.g. 'Priya@12345')
 * Parent username  = parent.parentId lowercase (e.g. 'par-2026-0029')
 * Parent password  = FatherFirstName@12345 (e.g. 'Neeraj@12345')
 */
export const provisionStudentAndParentAccounts = async ({
  student,
  parent,
  studentEmail,
  parentEmail,
}) => {
  // Ensure STUDENT and PARENT roles exist in RBAC
  let [studentRole, parentRole] = await Promise.all([
    Role.findOne({ name: 'STUDENT' }),
    Role.findOne({ name: 'PARENT' }),
  ]);

  if (!studentRole) {
    studentRole = await Role.create({
      name: 'STUDENT',
      displayName: 'Enrolled Student',
      description: 'Student portal access for timetable, homework, and marks.',
      hierarchyLevel: 9,
      isSystem: true,
    });
  }

  if (!parentRole) {
    parentRole = await Role.create({
      name: 'PARENT',
      displayName: 'Parent / Guardian',
      description: 'Guardian access to enrolled children records, fees, and report cards.',
      hierarchyLevel: 8,
      isSystem: true,
    });
  }

  const result = {
    studentUser: null,
    parentUser: null,
    studentCredentials: null,
    parentCredentials: null,
  };

  // 1. Provision Student User Account
  if (student?._id) {
    let existingStudentUser = await User.findOne({ studentId: student._id });
    const { baseUsername: nameUsername, password } = generateNameCredentials(
      student.firstName || student.name,
      student.studentId?.toLowerCase() || 'student'
    );
    const baseUsername = student.studentId?.trim().toLowerCase() || nameUsername;

    if (!existingStudentUser) {
      let uniqueUsername = baseUsername;
      let counter = 1;
      while (await User.exists({ username: uniqueUsername })) {
        uniqueUsername = `${baseUsername}-${counter++}`;
      }

      let validEmail = undefined;
      const rawEmail = studentEmail || student.contact?.email;
      if (rawEmail && typeof rawEmail === 'string' && rawEmail.includes('@')) {
        const cleanEmail = rawEmail.trim().toLowerCase();
        const taken = await User.exists({ email: cleanEmail });
        if (!taken) validEmail = cleanEmail;
      }

      const newUser = new User({
        username: uniqueUsername,
        email: validEmail,
        password: password,
        role: studentRole._id,
        studentId: student._id,
        isActive: true,
      });
      await newUser.save();

      result.studentUser = newUser;
      result.studentCredentials = {
        username: uniqueUsername,
        password: password,
        role: 'STUDENT',
        isNew: true,
      };
    } else {
      result.studentUser = existingStudentUser;
      result.studentCredentials = {
        username: existingStudentUser.username,
        password: password,
        role: 'STUDENT',
        isNew: false,
      };
    }
  }

  // 2. Provision Parent (Father / Guardian) User Account
  if (parent?._id) {
    let existingParentUser = await User.findOne({ parentId: parent._id });
    const fatherRawName = parent.fatherName || parent.primaryContactName || parent.name || 'parent';
    const { baseUsername: nameUsername, password } = generateNameCredentials(
      fatherRawName,
      parent.parentId?.toLowerCase() || 'parent'
    );
    const baseUsername = parent.parentId?.trim().toLowerCase() || nameUsername;

    if (!existingParentUser) {
      let uniqueUsername = baseUsername;
      let counter = 1;
      while (await User.exists({ username: uniqueUsername })) {
        uniqueUsername = `${baseUsername}-${counter++}`;
      }

      let validEmail = undefined;
      const rawEmail = parentEmail || parent.fatherEmail || parent.email;
      if (rawEmail && typeof rawEmail === 'string' && rawEmail.includes('@')) {
        const cleanEmail = rawEmail.trim().toLowerCase();
        const taken = await User.exists({ email: cleanEmail });
        if (!taken) validEmail = cleanEmail;
      }

      const newUser = new User({
        username: uniqueUsername,
        email: validEmail,
        password: password,
        role: parentRole._id,
        parentId: parent._id,
        isActive: true,
      });
      await newUser.save();

      result.parentUser = newUser;
      result.parentCredentials = {
        username: uniqueUsername,
        password: password,
        role: 'PARENT',
        isNew: true,
      };
    } else {
      result.parentUser = existingParentUser;
      result.parentCredentials = {
        username: existingParentUser.username,
        password: password,
        role: 'PARENT',
        isNew: false,
      };
    }
  }

  return result;
};

/**
 * Synchronizes all existing Student and Parent User accounts to follow the standard pattern:
 * - Student: username = student.studentId.toLowerCase() (e.g. stu-2026-0027), password = FirstName@12345
 * - Parent:  username = parent.parentId.toLowerCase()   (e.g. par-2026-0029), password = FatherFirstName@12345
 */
export const syncExistingStudentParentCredentials = async ({ forcePasswordReset = false } = {}) => {
  const stats = {
    studentsCreated: 0,
    studentsUpdated: 0,
    parentsCreated: 0,
    parentsUpdated: 0,
  };

  let [studentRole, parentRole] = await Promise.all([
    Role.findOne({ name: 'STUDENT' }),
    Role.findOne({ name: 'PARENT' }),
  ]);

  if (!studentRole) {
    studentRole = await Role.create({
      name: 'STUDENT',
      displayName: 'Enrolled Student',
      description: 'Student portal access for timetable, homework, and marks.',
      hierarchyLevel: 9,
      isSystem: true,
    });
  }

  if (!parentRole) {
    parentRole = await Role.create({
      name: 'PARENT',
      displayName: 'Parent / Guardian',
      description: 'Guardian access to enrolled children records, fees, and report cards.',
      hierarchyLevel: 8,
      isSystem: true,
    });
  }

  // 1. Sync Students
  const students = await Student.find().lean();
  for (const student of students) {
    if (!student.studentId) continue;
    const targetUsername = student.studentId.trim().toLowerCase();
    const { password } = generateNameCredentials(
      student.firstName || student.name,
      targetUsername
    );

    const existingUser = await User.findOne({ studentId: student._id });
    if (!existingUser) {
      let uniqueUsername = targetUsername;
      let counter = 1;
      while (await User.exists({ username: uniqueUsername })) {
        uniqueUsername = `${targetUsername}-${counter++}`;
      }

      let validEmail = undefined;
      const rawEmail = student.contact?.email;
      if (rawEmail && typeof rawEmail === 'string' && rawEmail.includes('@')) {
        const cleanEmail = rawEmail.trim().toLowerCase();
        if (!(await User.exists({ email: cleanEmail }))) {
          validEmail = cleanEmail;
        }
      }

      await User.create({
        username: uniqueUsername,
        email: validEmail,
        password,
        role: studentRole._id,
        studentId: student._id,
        isActive: true,
      });
      stats.studentsCreated++;
    } else if (existingUser.username !== targetUsername || forcePasswordReset) {
      const collision = await User.exists({ username: targetUsername, _id: { $ne: existingUser._id } });
      if (!collision) {
        existingUser.username = targetUsername;
      }
      existingUser.password = password;
      await existingUser.save();
      stats.studentsUpdated++;
    }
  }

  // 2. Sync Parents
  const parents = await Parent.find().lean();
  for (const parent of parents) {
    if (!parent.parentId) continue;
    const targetUsername = parent.parentId.trim().toLowerCase();
    const fatherRawName = parent.fatherName || parent.primaryContactName || parent.name || 'parent';
    const { password } = generateNameCredentials(fatherRawName, targetUsername);

    const existingUser = await User.findOne({ parentId: parent._id });
    if (!existingUser) {
      let uniqueUsername = targetUsername;
      let counter = 1;
      while (await User.exists({ username: uniqueUsername })) {
        uniqueUsername = `${targetUsername}-${counter++}`;
      }

      let validEmail = undefined;
      const rawEmail = parent.fatherEmail || parent.email;
      if (rawEmail && typeof rawEmail === 'string' && rawEmail.includes('@')) {
        const cleanEmail = rawEmail.trim().toLowerCase();
        if (!(await User.exists({ email: cleanEmail }))) {
          validEmail = cleanEmail;
        }
      }

      await User.create({
        username: uniqueUsername,
        email: validEmail,
        password,
        role: parentRole._id,
        parentId: parent._id,
        isActive: true,
      });
      stats.parentsCreated++;
    } else if (existingUser.username !== targetUsername || forcePasswordReset) {
      const collision = await User.exists({ username: targetUsername, _id: { $ne: existingUser._id } });
      if (!collision) {
        existingUser.username = targetUsername;
      }
      existingUser.password = password;
      await existingUser.save();
      stats.parentsUpdated++;
    }
  }

  return stats;
};

export default provisionStudentAndParentAccounts;
